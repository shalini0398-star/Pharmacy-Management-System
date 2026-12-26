package com.pharmacy.website.controller;

import com.pharmacy.website.entity.Order;
import com.pharmacy.website.service.OrderService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/orders")
public class OrderController {

    private final OrderService service;

    public OrderController(OrderService service) {
        this.service = service;
    }

    @GetMapping
    public List<Order> mine(Authentication a) {
        return service.mine(a.getName());
    }

    @GetMapping("/{id}")
    public Order get(@PathVariable Long id, Authentication a) {
        return service.get(a.getName(), id);
    }

    // Customer cancels their own Cash on Delivery order (only while it is PENDING)
    @PutMapping("/{id}/cancel")
    public Order cancel(@PathVariable Long id, Authentication a) {
        return service.cancel(a.getName(), id);
    }
}
