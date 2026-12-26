package com.pharmacy.website.controller;

import com.pharmacy.website.entity.Medicine;
import com.pharmacy.website.service.ImageStorageService;
import com.pharmacy.website.service.MedicineService;

import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
public class MedicineController {

    private final MedicineService service;
    private final ImageStorageService imageStorageService;

    public MedicineController(
            MedicineService service,
            ImageStorageService imageStorageService) {
        this.service = service;
        this.imageStorageService = imageStorageService;
    }

    // Store: medicines for sale, with optional search and category filter
    @GetMapping("/products")
    public Page<Medicine> products(
            @RequestParam(defaultValue = "") String keyword,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "8") int size) {

        return service.storePage(keyword, categoryId, page, size);
    }

    // Get one product by ID (hidden medicines are only shown to the admin)
    @GetMapping("/products/{id}")
    public Medicine product(@PathVariable Long id, Authentication authentication) {
        return service.getForStore(id, isAdmin(authentication));
    }

    // Same list as /products (kept for older clients)
    @GetMapping("/medicines")
    public Page<Medicine> medicines(
            @RequestParam(defaultValue = "") String keyword,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "8") int size) {

        return service.storePage(keyword, categoryId, page, size);
    }

    // Add a single medicine
    @PostMapping("/medicines")
    @PreAuthorize("hasRole('ADMIN')")
    public Medicine add(@RequestBody Medicine medicine) {
        medicine.setId(null);
        return service.save(medicine);
    }

    // Add multiple medicines
    @PostMapping("/medicines/bulk")
    @PreAuthorize("hasRole('ADMIN')")
    public List<Medicine> addBulk(
            @RequestBody List<Medicine> medicines) {

        if (medicines == null || medicines.isEmpty()) {
            throw new IllegalArgumentException(
                    "Medicine list cannot be empty");
        }

        List<Medicine> savedMedicines = new ArrayList<>();

        for (Medicine medicine : medicines) {
            medicine.setId(null);
            savedMedicines.add(service.save(medicine));
        }

        return savedMedicines;
    }

    // Update a medicine
    @PutMapping("/medicines/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Medicine update(
            @PathVariable Long id,
            @RequestBody Medicine medicine) {

        return service.update(id, medicine);
    }

    // Delete a medicine
    @DeleteMapping("/medicines/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, String> delete(@PathVariable Long id) {
        service.delete(id);
        return Map.of("message", "Medicine deleted");
    }

    // Upload an image for an existing medicine
    @PostMapping(
            value = "/medicines/{id}/image",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    @PreAuthorize("hasRole('ADMIN')")
    public Medicine uploadMedicineImage(
            @PathVariable Long id,
            @RequestParam("image") MultipartFile image) {

        Medicine medicine = service.get(id);

        try {
            String imageUrl = imageStorageService.store(image);
            medicine.setImageUrl(imageUrl);

            return service.save(medicine);

        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, e.getMessage());

        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Could not save medicine image.");
        }
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication != null
                && authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }
}
