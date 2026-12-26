
package com.pharmacy.website.controller;

import com.pharmacy.website.dto.*;
import com.pharmacy.website.entity.Order;
import com.pharmacy.website.service.CheckoutService;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;

@RestController
@RequestMapping("/checkout")
public class CheckoutController {

    private final CheckoutService service;

    public CheckoutController(CheckoutService service) {
        this.service = service;
    }

    // Existing Razorpay checkout
    @PostMapping("/create")
    public CheckoutResponse create(Authentication authentication)
            throws Exception {
        return service.create(authentication.getName());
    }

    // New Cash on Delivery checkout
    @PostMapping("/cod")
    public Order createCodOrder(Authentication authentication)
            throws Exception {
        return service.createCodOrder(authentication.getName());
    }

    // Existing Razorpay payment verification
    @PostMapping("/verify")
    public Order verify(
            @RequestBody PaymentVerificationRequest request,
            Authentication authentication) throws Exception {

        return service.verify(authentication.getName(), request);
    }
}
