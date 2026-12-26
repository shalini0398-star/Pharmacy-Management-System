package com.pharmacy.website.dto; import lombok.*;
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class RegisterRequest {
    private String username;
    private String email;
    private String password;
    private String mobileNumber;
    private String fullName;
    private String address; }
