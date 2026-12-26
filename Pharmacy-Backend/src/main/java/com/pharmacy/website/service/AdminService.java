package com.pharmacy.website.service;

import com.pharmacy.website.dto.AdminOrderResponse;
import com.pharmacy.website.entity.ContactMessage;
import com.pharmacy.website.entity.Medicine;
import com.pharmacy.website.entity.Order;
import com.pharmacy.website.entity.OrderItem;
import com.pharmacy.website.entity.User;
import com.pharmacy.website.repository.ContactMessageRepository;
import com.pharmacy.website.repository.MedicineRepository;
import com.pharmacy.website.repository.OrderRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class AdminService {

    private static final List<String> STATUSES =
            List.of("PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED");

    private final OrderRepository orders;
    private final MedicineRepository medicines;
    private final ContactMessageRepository messages;

    public AdminService(
            OrderRepository orders,
            MedicineRepository medicines,
            ContactMessageRepository messages) {
        this.orders = orders;
        this.medicines = medicines;
        this.messages = messages;
    }

    // ------------------------------------------------------------
    // ORDERS
    // ------------------------------------------------------------

    @Transactional(readOnly = true)
    public List<AdminOrderResponse> allOrders() {

        List<Order> list =
                orders.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));

        List<AdminOrderResponse> result = new ArrayList<>();

        for (Order order : list) {

            // Online payments that were started but never paid are hidden
            boolean unpaidOnline =
                    "RAZORPAY".equalsIgnoreCase(order.getPaymentMethod())
                            && "PENDING".equalsIgnoreCase(order.getStatus());

            if (!unpaidOnline) {
                result.add(toResponse(order));
            }
        }

        return result;
    }

    @Transactional
    public AdminOrderResponse updateStatus(Long id, String newStatus) {

        if (newStatus == null || newStatus.isBlank()) {
            throw new RuntimeException("Status is required");
        }

        String status = newStatus.trim().toUpperCase();

        if (!STATUSES.contains(status)) {
            throw new RuntimeException("Invalid status: " + newStatus);
        }

        Order order = orders.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        String current = order.getStatus();

        boolean wasCancelled = "CANCELLED".equalsIgnoreCase(current);

        if (wasCancelled && !status.equals("CANCELLED")) {
            throw new RuntimeException("A cancelled order cannot be changed");
        }

        // Cancelling gives the stock back (only if stock was taken earlier:
        // COD orders take stock when placed, online orders when paid)
        if (status.equals("CANCELLED") && !wasCancelled) {

            boolean stockWasTaken =
                    "COD".equalsIgnoreCase(order.getPaymentMethod())
                            || !"PENDING".equalsIgnoreCase(current);

            if (stockWasTaken) {
                for (OrderItem item : order.getItems()) {
                    medicines.findById(item.getProductId()).ifPresent(medicine -> {
                        medicine.setStock(medicine.getStock() + item.getQuantity());
                        medicines.save(medicine);
                    });
                }
            }
        }

        order.setStatus(status);

        return toResponse(orders.save(order));
    }

    private AdminOrderResponse toResponse(Order order) {

        User user = order.getUser();

        String name = user.getFullName() != null && !user.getFullName().isBlank()
                ? user.getFullName()
                : user.getUsername();

        return AdminOrderResponse.builder()
                .id(order.getId())
                .status(order.getStatus())
                .paymentMethod(order.getPaymentMethod())
                .totalAmount(order.getTotalAmount())
                .createdAt(order.getCreatedAt())
                .razorpayPaymentId(order.getRazorpayPaymentId())
                .items(order.getItems())
                .customerName(name)
                .customerUsername(user.getUsername())
                .customerEmail(user.getEmail())
                .customerMobile(user.getMobileNumber())
                .customerAddress(user.getAddress())
                .build();
    }


    // ------------------------------------------------------------
    // DASHBOARD
    // ------------------------------------------------------------

    @Transactional(readOnly = true)
    public Map<String, Object> stats() {

        List<Medicine> lowStock =
                medicines.findByStockLessThanEqualAndSaleStatusIgnoreCaseOrderByStockAsc(
                        10, "AVAILABLE");

        Map<String, Object> stats = new LinkedHashMap<>();

        stats.put("revenue", orders.revenue());
        stats.put("orders", orders.countVisible());
        stats.put("toProcess", orders.countToProcess());
        stats.put("products", medicines.count());
        stats.put("messages", messages.count());
        stats.put("lowStockCount", lowStock.size());
        stats.put("lowStock", lowStock.subList(0, Math.min(6, lowStock.size())));

        return stats;
    }

    // ------------------------------------------------------------
    // ALL MEDICINES (including the ones hidden from the store)
    // ------------------------------------------------------------

    public Page<Medicine> allMedicines(String keyword, int page, int size) {

        PageRequest pageRequest = PageRequest.of(
                Math.max(page, 0),
                Math.min(Math.max(size, 1), 100),
                Sort.by("id").descending());

        return medicines.search(keyword == null ? "" : keyword.trim(), pageRequest);
    }

    // ------------------------------------------------------------
    // CONTACT MESSAGES
    // ------------------------------------------------------------

    public List<ContactMessage> allMessages() {
        return messages.findAllByOrderByCreatedAtDesc();
    }

    public void deleteMessage(Long id) {

        if (!messages.existsById(id)) {
            throw new RuntimeException("Message not found");
        }

        messages.deleteById(id);
    }
}
