package com.pharmacy.website.dto; import lombok.*; @Getter @Setter @NoArgsConstructor @AllArgsConstructor public class AddToCartRequest { private Long medicineId; private int quantity; }
