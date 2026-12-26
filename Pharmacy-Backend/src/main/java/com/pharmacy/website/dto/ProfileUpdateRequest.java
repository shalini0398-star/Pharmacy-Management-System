package com.pharmacy.website.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ProfileUpdateRequest {

    private String fullName;
    private String email;
    private String mobileNumber;
private String address;}