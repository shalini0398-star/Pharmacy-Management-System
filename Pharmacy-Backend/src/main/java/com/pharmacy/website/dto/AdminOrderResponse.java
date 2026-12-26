package com.pharmacy.website.dto;

import com.pharmacy.website.entity.OrderItem;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

// Order as shown in the admin panel (includes the customer's details)
@Getter
@Builder
public class AdminOrderResponse {

    private Long id;
    private String status;
    private String paymentMethod;
    private BigDecimal totalAmount;
    private LocalDateTime createdAt;
    private String razorpayPaymentId;
    private List<OrderItem> items;

    private String customerName;
    private String customerUsername;
    private String customerEmail;
    private String customerMobile;
    private String customerAddress;
}
