package com.pharmacy.website.dto; import lombok.*;
@Getter @Setter @Builder
public class UserDTO { private Long id;
    private String username;
    private String email; String mobileNumber;
    private String fullName;
    private String address;
    private String role; }
