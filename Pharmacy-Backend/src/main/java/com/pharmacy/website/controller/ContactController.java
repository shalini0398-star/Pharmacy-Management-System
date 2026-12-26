package com.pharmacy.website.controller;

import com.pharmacy.website.dto.ContactRequest;
import com.pharmacy.website.entity.ContactMessage;
import com.pharmacy.website.repository.ContactMessageRepository;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

// Public endpoint used by the Contact Us form
@RestController
public class ContactController {

    private final ContactMessageRepository repo;

    public ContactController(ContactMessageRepository repo) {
        this.repo = repo;
    }

    @PostMapping("/contact")
    public Map<String, String> send(@RequestBody ContactRequest request) {

        String name = clean(request.getName());
        String email = clean(request.getEmail());
        String phone = clean(request.getPhone());
        String message = clean(request.getMessage());

        if (name.isEmpty() || email.isEmpty() || message.isEmpty()) {
            throw new RuntimeException("Name, email and message are required");
        }

        if (!email.contains("@") || email.length() > 150) {
            throw new RuntimeException("Please enter a valid email address");
        }

        if (name.length() > 100) {
            throw new RuntimeException("Name is too long");
        }

        if (phone.length() > 20) {
            throw new RuntimeException("Phone number is too long");
        }

        if (message.length() > 2000) {
            throw new RuntimeException("Message must be 2000 characters or less");
        }

        ContactMessage contactMessage = new ContactMessage();
        contactMessage.setName(name);
        contactMessage.setEmail(email);
        contactMessage.setPhone(phone.isEmpty() ? null : phone);
        contactMessage.setMessage(message);

        repo.save(contactMessage);

        return Map.of("message", "Thank you! Your message has been sent.");
    }

    private String clean(String value) {
        return value == null ? "" : value.trim();
    }
}
