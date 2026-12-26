package com.pharmacy.website.repository;

import com.pharmacy.website.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);

    Optional<Order> findByRazorpayOrderId(String id);

    Optional<Order> findByRazorpayPaymentId(String id);

    // ---- admin dashboard figures ----

    // money that has actually been received
    @Query("select coalesce(sum(o.totalAmount), 0) from Order o "
            + "where o.status in ('PAID', 'DELIVERED')")
    BigDecimal revenue();

    // every order except online payments that were started but never paid
    @Query("select count(o) from Order o "
            + "where not (o.paymentMethod = 'RAZORPAY' and o.status = 'PENDING')")
    long countVisible();

    // orders waiting for the admin: new COD orders and paid online orders
    @Query("select count(o) from Order o "
            + "where (o.paymentMethod = 'COD' and o.status = 'PENDING') or o.status = 'PAID'")
    long countToProcess();
}
