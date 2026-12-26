package com.pharmacy.website.controller;

import com.pharmacy.website.entity.Category;
import com.pharmacy.website.exception.ValidationException;
import com.pharmacy.website.repository.CategoryRepository;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/categories")
public class CategoryController {

    private final CategoryRepository repo;

    public CategoryController(CategoryRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<Category> all() {
        return repo.findAll();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Category add(@RequestBody Category c) {

        String name = c.getName() == null ? "" : c.getName().trim();

        if (name.isEmpty()) {
            throw new ValidationException("name", "Category name is required");
        }

        if (name.length() > 100) {
            throw new ValidationException("name", "Category name must be 100 characters or less");
        }

        if (repo.existsByNameIgnoreCase(name)) {
            throw new ValidationException("name", "This category already exists");
        }

        Category category = new Category();
        category.setName(name);

        return repo.save(category);
    }
}
