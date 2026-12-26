package com.pharmacy.website.service;

import com.pharmacy.website.entity.Category;
import com.pharmacy.website.entity.Medicine;
import com.pharmacy.website.exception.ValidationException;
import com.pharmacy.website.repository.CategoryRepository;
import com.pharmacy.website.repository.MedicineRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class MedicineService {

    private static final int MAX_PAGE_SIZE = 100;

    private final MedicineRepository repo;
    private final CategoryRepository categories;

    public MedicineService(MedicineRepository repo, CategoryRepository categories) {
        this.repo = repo;
        this.categories = categories;
    }

    private PageRequest pageRequest(int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), MAX_PAGE_SIZE);
        return PageRequest.of(safePage, safeSize, Sort.by("id").descending());
    }

    // The store: only medicines that are for sale, optionally in one category
    public Page<Medicine> storePage(String keyword, Long categoryId, int page, int size) {
        return repo.searchStore(
                keyword == null ? "" : keyword.trim(),
                categoryId,
                pageRequest(page, size));
    }

    // The admin panel: every medicine
    public Page<Medicine> adminPage(String keyword, int page, int size) {
        return repo.search(
                keyword == null ? "" : keyword.trim(),
                pageRequest(page, size));
    }

    public List<Medicine> all() {
        return repo.findAll();
    }

    public Medicine get(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Medicine not found"));
    }

    // A medicine that is hidden from sale is only visible to the admin
    public Medicine getForStore(Long id, boolean admin) {

        Medicine medicine = get(id);

        if (!admin && !"AVAILABLE".equalsIgnoreCase(medicine.getSaleStatus())) {
            throw new RuntimeException("Medicine not found");
        }

        return medicine;
    }

    public Medicine save(Medicine m) {

        validate(m);

        return repo.save(m);
    }

    public Medicine update(Long id, Medicine m) {

        Medicine existing = get(id);

        m.setId(id);

        // the edit form does not send the image, so keep the current one
        if (m.getImageUrl() == null || m.getImageUrl().isBlank()) {
            m.setImageUrl(existing.getImageUrl());
        }

        return save(m);
    }

    public void delete(Long id) {

        if (!repo.existsById(id)) {
            throw new RuntimeException("Medicine not found");
        }

        repo.deleteById(id);
    }

    // Checks every field the admin form (or an API call) can send
    private void validate(Medicine m) {

        java.util.Map<String, String> errors = new java.util.LinkedHashMap<>();

        String name = m.getName() == null ? "" : m.getName().trim();

        if (name.isEmpty()) {
            errors.put("name", "Medicine name is required");
        } else if (name.length() > 150) {
            errors.put("name", "Medicine name must be 150 characters or less");
        }

        if (!(m.getPrice() > 0) || Double.isInfinite(m.getPrice())) {
            errors.put("price", "Price must be greater than 0");
        } else if (m.getPrice() > 1_000_000) {
            errors.put("price", "Price is too high");
        }

        if (m.getStock() < 0) {
            errors.put("stock", "Stock cannot be negative");
        }

        if (m.getDescription() != null && m.getDescription().length() > 2000) {
            errors.put("description", "Description must be 2000 characters or less");
        }

        if (m.getManufacturer() != null && m.getManufacturer().length() > 150) {
            errors.put("manufacturer", "Manufacturer must be 150 characters or less");
        }

        // category must exist
        if (m.getCategory() == null || m.getCategory().getId() == null) {
            errors.put("category", "Please choose a category");
        } else {
            Category category = categories.findById(m.getCategory().getId()).orElse(null);

            if (category == null) {
                errors.put("category", "The chosen category does not exist");
            } else {
                m.setCategory(category);
            }
        }

        // sale status: only AVAILABLE or UNAVAILABLE
        String status = m.getSaleStatus() == null ? "" : m.getSaleStatus().trim().toUpperCase();

        if (status.isEmpty()) {
            status = "AVAILABLE";
        } else if (!status.equals("AVAILABLE") && !status.equals("UNAVAILABLE")) {
            errors.put("saleStatus", "Sale status must be AVAILABLE or UNAVAILABLE");
        }

        if (!errors.isEmpty()) {
            throw new ValidationException(errors);
        }

        m.setName(name);
        m.setSaleStatus(status);

        // prices are kept to 2 decimals (payments are made in paise)
        m.setPrice(
                BigDecimal.valueOf(m.getPrice())
                        .setScale(2, RoundingMode.HALF_UP)
                        .doubleValue());
    }
}
