package com.pharmacy.website.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
@Entity @Table(name="medicines")
public class Medicine {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false) private String name;
 @Column(length=2000) private String description;
 private double price;
 private int stock;
 private String imageUrl;
 private String manufacturer;
 private String saleStatus;
 private boolean prescriptionRequired;
 private LocalDate expiryDate;
 @ManyToOne @JoinColumn(name="category_id") private Category category;

 // Compatibility with the existing Ecommerce frontend.
 @Transient @JsonIgnore
 public List<String> getImageUrlsInternal(){ return null; }
 @Transient
 public List<String> getImageUrls(){ return imageUrl == null || imageUrl.isBlank() ? List.of() : List.of(imageUrl); }
}
