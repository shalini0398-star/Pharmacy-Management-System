package com.pharmacy.website.dto; import lombok.*;
@Getter
@Setter
public class OtpVerifyRequest
{ private String mobileNumber;
    private String otp;
}
