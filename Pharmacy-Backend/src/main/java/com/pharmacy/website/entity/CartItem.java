package com.pharmacy.website.entity;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
@Entity @Table(name="cart_items")
public class CartItem {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @JsonIgnore @ManyToOne @JoinColumn(name="cart_id",nullable=false) private Cart cart;
 @ManyToOne @JoinColumn(name="medicine_id",nullable=false) private Medicine medicine;
 private int quantity;
 // Existing frontend expects item.product and item.subTotal.
 public Medicine getProduct(){ return medicine; }
 public BigDecimal getSubTotal(){ return BigDecimal.valueOf(medicine.getPrice()).multiply(BigDecimal.valueOf(quantity)); }
}
