package com.pharmacy.website.service;

import com.pharmacy.website.entity.Order;
import com.pharmacy.website.entity.OrderItem;
import com.pharmacy.website.entity.User;
import com.pharmacy.website.repository.MedicineRepository;
import com.pharmacy.website.repository.OrderRepository;
import com.pharmacy.website.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orders;
    private final UserRepository users;
    private final MedicineRepository medicines;

    public OrderService(
            OrderRepository orders,
            UserRepository users,
            MedicineRepository medicines) {
        this.orders = orders;
        this.users = users;
        this.medicines = medicines;
    }

    public List<Order> mine(String u) {

        User user = users.findByUsername(u)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // online payments that were started but never paid are not real orders
        return orders.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .filter(order -> !("RAZORPAY".equalsIgnoreCase(order.getPaymentMethod())
                        && "PENDING".equalsIgnoreCase(order.getStatus())))
                .toList();
    }

    public Order get(String u, Long id) {

        Order o = orders.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (!o.getUser().getUsername().equals(u)) {
            throw new RuntimeException("Order not found");
        }

        return o;
    }

    // A customer can cancel their own Cash on Delivery order until the admin ships it.
    // (Paid online orders need a refund, so those are handled by the store.)
    @Transactional
    public Order cancel(String username, Long id) {

        Order order = get(username, id);

        if (!"COD".equalsIgnoreCase(order.getPaymentMethod())) {
            throw new RuntimeException(
                    "Online paid orders cannot be cancelled here. Please contact us.");
        }

        if (!"PENDING".equalsIgnoreCase(order.getStatus())) {
            throw new RuntimeException("This order can no longer be cancelled");
        }

        // COD orders take the stock when they are placed, so give it back
        for (OrderItem item : order.getItems()) {
            medicines.findById(item.getProductId()).ifPresent(medicine -> {
                medicine.setStock(medicine.getStock() + item.getQuantity());
                medicines.save(medicine);
            });
        }

        order.setStatus("CANCELLED");

        return orders.save(order);
    }
}
