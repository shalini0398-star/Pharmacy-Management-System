
package com.pharmacy.website.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "orders")
public class Order {

 @Id
 @GeneratedValue(strategy = GenerationType.IDENTITY)
 private Long id;

 @ManyToOne
 @JoinColumn(name = "user_id", nullable = false)
 @JsonIgnore
 private User user;

 @OneToMany(
         mappedBy = "order",
         cascade = CascadeType.ALL,
         orphanRemoval = true,
         fetch = FetchType.EAGER
 )
 @Builder.Default
 private List<OrderItem> items = new ArrayList<>();

 @Column(nullable = false)
 private BigDecimal totalAmount;

 @Column(nullable = false)
 private String status;

 // New field: COD or RAZORPAY
 @Column(nullable = false)
 private String paymentMethod;

 // Existing Razorpay fields
 @Column(unique = true)
 private String razorpayOrderId;

 @Column(unique = true)
 private String razorpayPaymentId;

 @Column(nullable = false)
 private LocalDateTime createdAt;

 @PrePersist
 public void prePersist() {
  if (createdAt == null) {
   createdAt = LocalDateTime.now();
  }
 }
}
