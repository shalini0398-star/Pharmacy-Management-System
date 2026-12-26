package com.pharmacy.website.controller;

import com.pharmacy.website.dto.AdminOrderResponse;
import com.pharmacy.website.entity.ContactMessage;
import com.pharmacy.website.entity.Medicine;
import com.pharmacy.website.service.AdminService;
import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

// Everything under /admin is only for users with the ADMIN role
@RestController
@RequestMapping("/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService service;

    public AdminController(AdminService service) {
        this.service = service;
    }

    // Numbers for the dashboard
    @GetMapping("/stats")
    public Map<String, Object> stats() {
        return service.stats();
    }

    // Every medicine, including the ones hidden from the store
    @GetMapping("/medicines")
    public Page<Medicine> medicines(
            @RequestParam(defaultValue = "") String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return service.allMedicines(keyword, page, size);
    }

    // All orders (newest first) with customer details
    @GetMapping("/orders")
    public List<AdminOrderResponse> orders() {
        return service.allOrders();
    }

    // Change the status of an order: { "status": "SHIPPED" }
    @PutMapping("/orders/{id}/status")
    public AdminOrderResponse updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {

        return service.updateStatus(id, body.get("status"));
    }

    // Messages sent from the Contact Us page
    @GetMapping("/messages")
    public List<ContactMessage> messages() {
        return service.allMessages();
    }

    @DeleteMapping("/messages/{id}")
    public Map<String, String> deleteMessage(@PathVariable Long id) {
        service.deleteMessage(id);
        return Map.of("message", "Message deleted");
    }
}
