
package com.pharmacy.website.service;

import com.pharmacy.website.config.RazorpayConfig;
import com.pharmacy.website.dto.CheckoutResponse;
import com.pharmacy.website.dto.PaymentVerificationRequest;
import com.pharmacy.website.entity.Cart;
import com.pharmacy.website.entity.CartItem;
import com.pharmacy.website.entity.Medicine;
import com.pharmacy.website.entity.Order;
import com.pharmacy.website.entity.OrderItem;
import com.pharmacy.website.entity.User;
import com.pharmacy.website.repository.CartItemRepository;
import com.pharmacy.website.repository.CartRepository;
import com.pharmacy.website.repository.MedicineRepository;
import com.pharmacy.website.repository.OrderRepository;
import com.pharmacy.website.repository.UserRepository;
import com.razorpay.RazorpayClient;
import com.razorpay.Utils;
import org.json.JSONObject;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
public class CheckoutService {

 private final UserRepository users;
 private final CartService cartService;
 private final CartRepository carts;
 private final CartItemRepository cartItems;
 private final MedicineRepository medicines;
 private final OrderRepository orders;
 private final RazorpayClient razorpay;
 private final RazorpayConfig config;

 public CheckoutService(
         UserRepository users,
         CartService cartService,
         CartRepository carts,
         CartItemRepository cartItems,
         MedicineRepository medicines,
         OrderRepository orders,
         RazorpayClient razorpay,
         RazorpayConfig config) {

  this.users = users;
  this.cartService = cartService;
  this.carts = carts;
  this.cartItems = cartItems;
  this.medicines = medicines;
  this.orders = orders;
  this.razorpay = razorpay;
  this.config = config;
 }

 // =========================================
 // RAZORPAY CHECKOUT
 // =========================================

 @Transactional
 public CheckoutResponse create(String username) throws Exception {

  if (config.getKeyId() == null
          || config.getKeyId().isBlank()
          || config.getKeyId().startsWith("CHANGE_ME")
          || config.getKeySecret() == null
          || config.getKeySecret().isBlank()
          || config.getKeySecret().startsWith("CHANGE_ME")) {

   throw new IllegalStateException(
           "Razorpay is not configured. Check application.properties");
  }

  User user = users.findByUsername(username)
          .orElseThrow(() ->
                  new RuntimeException("User not found"));

  requireDeliveryDetails(user);

  Cart cart = cartService.getOrCreate(user.getId());

  List<CartItem> cartItemList =
          cartItems.findByCartId(cart.getId());

  if (cartItemList.isEmpty()) {
   throw new RuntimeException("Cart is empty");
  }

  BigDecimal totalAmount = BigDecimal.ZERO;
  List<OrderItem> orderItemList = new ArrayList<>();

  for (CartItem cartItem : cartItemList) {

   Medicine medicine = cartItem.getMedicine();

   validateMedicine(medicine, cartItem.getQuantity());

   BigDecimal unitPrice =
           BigDecimal.valueOf(medicine.getPrice());

   BigDecimal subtotal = unitPrice.multiply(
           BigDecimal.valueOf(cartItem.getQuantity()));

   totalAmount = totalAmount.add(subtotal);

   OrderItem orderItem = OrderItem.builder()
           .productId(medicine.getId())
           .productName(medicine.getName())
           .unitPrice(unitPrice)
           .quantity(cartItem.getQuantity())
           .build();

   orderItemList.add(orderItem);
  }

  // Convert INR to paise for Razorpay.
  long paise = totalAmount
          .movePointRight(2)
          .longValueExact();

  JSONObject razorpayRequest = new JSONObject();
  razorpayRequest.put("amount", paise);
  razorpayRequest.put("currency", "INR");
  razorpayRequest.put(
          "receipt",
          "pharmacy_" + System.currentTimeMillis());

  com.razorpay.Order razorpayOrder =
          razorpay.orders.create(razorpayRequest);

  String razorpayOrderId =
          razorpayOrder.get("id").toString();

  Order localOrder = new Order();
  localOrder.setUser(user);
  localOrder.setTotalAmount(totalAmount);
  localOrder.setStatus("PENDING");
  localOrder.setPaymentMethod("RAZORPAY");
  localOrder.setRazorpayOrderId(razorpayOrderId);

  for (OrderItem item : orderItemList) {
   item.setOrder(localOrder);
  }

  localOrder.setItems(orderItemList);
  orders.save(localOrder);

  return new CheckoutResponse(
          razorpayOrderId,
          paise,
          "INR",
          config.getKeyId());
 }

 // =========================================
 // CASH ON DELIVERY CHECKOUT
 // =========================================

 @Transactional
 public Order createCodOrder(String username) {

  User user = users.findByUsername(username)
          .orElseThrow(() ->
                  new RuntimeException("User not found"));

  requireDeliveryDetails(user);

  Cart cart = cartService.getOrCreate(user.getId());

  List<CartItem> cartItemList =
          cartItems.findByCartId(cart.getId());

  if (cartItemList.isEmpty()) {
   throw new RuntimeException("Cart is empty");
  }

  BigDecimal totalAmount = BigDecimal.ZERO;
  List<OrderItem> orderItemList = new ArrayList<>();

  // Validate every item and calculate using current DB prices.
  for (CartItem cartItem : cartItemList) {

   Medicine medicine = cartItem.getMedicine();

   validateMedicine(medicine, cartItem.getQuantity());

   BigDecimal unitPrice =
           BigDecimal.valueOf(medicine.getPrice());

   BigDecimal subtotal = unitPrice.multiply(
           BigDecimal.valueOf(cartItem.getQuantity()));

   totalAmount = totalAmount.add(subtotal);

   OrderItem item = OrderItem.builder()
           .productId(medicine.getId())
           .productName(medicine.getName())
           .unitPrice(unitPrice)
           .quantity(cartItem.getQuantity())
           .build();

   orderItemList.add(item);
  }

  // Create the local COD order. No Razorpay API call.
  Order order = new Order();
  order.setUser(user);
  order.setTotalAmount(totalAmount);
  order.setStatus("PENDING");
  order.setPaymentMethod("COD");
  order.setRazorpayOrderId(null);
  order.setRazorpayPaymentId(null);

  for (OrderItem item : orderItemList) {
   item.setOrder(order);
  }

  order.setItems(orderItemList);

  // Save order and order items.
  Order savedOrder = orders.save(order);

  // Reduce stock for the placed COD order.
  // Ensure your medicine repository uses appropriate
  // transaction/locking rules for concurrent checkouts.
  for (int i = 0; i < cartItemList.size(); i++) {

   CartItem cartItem = cartItemList.get(i);
   Medicine medicine = cartItem.getMedicine();

   medicine.setStock(
           medicine.getStock() - cartItem.getQuantity());

   medicines.save(medicine);
  }

  // Clear cart after successful COD order creation.
  cartItems.deleteAll(cartItemList);

  return savedOrder;
 }

 // =========================================
 // RAZORPAY PAYMENT VERIFICATION
 // =========================================

 @Transactional
 public Order verify(
         String username,
         PaymentVerificationRequest request) throws Exception {

  User user = users.findByUsername(username)
          .orElseThrow(() ->
                  new RuntimeException("User not found"));

  Order order = orders.findByRazorpayOrderId(
                  request.getRazorpayOrderId())
          .orElseThrow(() ->
                  new RuntimeException("Razorpay order not found"));

  if (!order.getUser().getId().equals(user.getId())) {
   throw new RuntimeException("Invalid order owner");
  }

  // Do not accept Razorpay verification for COD orders.
  if (!"RAZORPAY".equals(order.getPaymentMethod())) {
   throw new RuntimeException(
           "This order does not use Razorpay");
  }

  if (request.getRazorpayPaymentId() == null
          || request.getRazorpaySignature() == null) {
   throw new RuntimeException(
           "Payment verification details are missing");
  }

  boolean validSignature = Utils.verifyPaymentSignature(
          new JSONObject()
                  .put("razorpay_order_id",
                          request.getRazorpayOrderId())
                  .put("razorpay_payment_id",
                          request.getRazorpayPaymentId())
                  .put("razorpay_signature",
                          request.getRazorpaySignature()),
          config.getKeySecret());

  if (!validSignature) {
   throw new RuntimeException(
           "Payment signature verification failed");
  }

  // Idempotency: do not deduct stock twice.
  if ("PAID".equals(order.getStatus())) {
   if (!request.getRazorpayPaymentId().equals(
           order.getRazorpayPaymentId())) {
    throw new RuntimeException(
            "Order already paid with a different payment");
   }
   return order;
  }

  if (!"PENDING".equals(order.getStatus())) {
   throw new RuntimeException(
           "Order cannot be paid in current status: "
                   + order.getStatus());
  }

  if (order.getItems() == null || order.getItems().isEmpty()) {
   throw new RuntimeException("Order items not found");
  }

  // Validate all stock before changing any stock.
  List<Medicine> medicineList = new ArrayList<>();

  for (OrderItem item : order.getItems()) {

   Medicine medicine = medicines.findById(item.getProductId())
           .orElseThrow(() ->
                   new RuntimeException(
                           "Medicine not found: "
                                   + item.getProductName()));

   validateMedicine(medicine, item.getQuantity());
   medicineList.add(medicine);
  }

  // Reduce stock only after successful payment verification.
  for (int i = 0; i < order.getItems().size(); i++) {

   OrderItem item = order.getItems().get(i);
   Medicine medicine = medicineList.get(i);

   medicine.setStock(
           medicine.getStock() - item.getQuantity());

   medicines.save(medicine);
  }

  order.setRazorpayPaymentId(
          request.getRazorpayPaymentId());
  order.setStatus("PAID");

  Order savedOrder = orders.save(order);

  // Clear cart after successful payment.
  Cart cart = cartService.getOrCreate(user.getId());

  List<CartItem> currentCartItems =
          cartItems.findByCartId(cart.getId());

  if (!currentCartItems.isEmpty()) {
   cartItems.deleteAll(currentCartItems);
  }

  return savedOrder;
 }

 // =========================================
 // COMMON MEDICINE VALIDATION
 // =========================================

 private void validateMedicine(
         Medicine medicine, int quantity) {

  if (quantity <= 0) {
   throw new RuntimeException("Invalid medicine quantity");
  }

  if (quantity > medicine.getStock()) {
   throw new RuntimeException(
           "Insufficient stock for " + medicine.getName());
  }

  if (!"AVAILABLE".equalsIgnoreCase(
          medicine.getSaleStatus())) {
   throw new RuntimeException(
           "Medicine unavailable: " + medicine.getName());
  }
 }

 // Orders are delivered to the address saved in the customer's profile
 private void requireDeliveryDetails(User user) {

  if (user.getAddress() == null
          || user.getAddress().isBlank()
          || user.getMobileNumber() == null
          || user.getMobileNumber().isBlank()) {

   throw new RuntimeException(
           "Please add your delivery address and mobile number "
                   + "in your profile before placing an order");
  }
 }
}
