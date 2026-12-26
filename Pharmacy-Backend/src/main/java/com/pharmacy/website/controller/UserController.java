package com.pharmacy.website.controller;

import com.pharmacy.website.dto.PasswordChangeRequest;
import com.pharmacy.website.dto.ProfileUpdateRequest;
import com.pharmacy.website.dto.UserDTO;
import com.pharmacy.website.repository.UserRepository;
import com.pharmacy.website.service.AuthService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/users")
public class UserController {

    private final UserRepository repo;
    private final AuthService auth;

    public UserController(UserRepository repo, AuthService auth) {
        this.repo = repo;
        this.auth = auth;
    }

    // The logged-in user
    @GetMapping("/me")
    public UserDTO me(Authentication a) {
        return auth.dto(repo.findByUsername(a.getName()).orElseThrow());
    }

    // Edit name, email, mobile number and address
    @PutMapping("/me")
    public UserDTO updateProfile(
            @RequestBody ProfileUpdateRequest request,
            Authentication a) {

        return auth.updateProfile(a.getName(), request);
    }

    // Change password (needs the current password)
    @PutMapping("/me/password")
    public Map<String, String> changePassword(
            @RequestBody PasswordChangeRequest request,
            Authentication a) {

        auth.changePassword(a.getName(), request);

        return Map.of("message", "Password changed successfully");
    }

    // Public: used by the register form to tell if a value is already taken
    @GetMapping("/check")
    public Map<String, Boolean> check(
            @RequestParam(required = false) String username,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) String mobile) {

        return auth.availability(username, email, mobile);
    }
}
