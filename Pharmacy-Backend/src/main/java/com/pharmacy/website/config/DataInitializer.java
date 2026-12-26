package com.pharmacy.website.config;

import com.pharmacy.website.entity.Category;
import com.pharmacy.website.entity.Medicine;
import com.pharmacy.website.repository.CategoryRepository;
import com.pharmacy.website.repository.MedicineRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {
    @Bean
    CommandLineRunner seedPharmacyData(CategoryRepository categories, MedicineRepository medicines) {
        return args -> {
            if (categories.count() == 0) {
                Category pain = categories.save(new Category(null, "Pain Relief"));
                Category cold = categories.save(new Category(null, "Cold & Cough"));
                Category vitamin = categories.save(new Category(null, "Vitamins & Supplements"));
                medicines.save(new Medicine(null, "Paracetamol 500mg", "For temporary relief of fever and mild pain.", 35.0, 100, "https://via.placeholder.com/300x300.png?text=Paracetamol", "PharmaCare", "AVAILABLE", false, null, pain));
                medicines.save(new Medicine(null, "Vitamin C 500mg", "Vitamin C supplement tablets.", 120.0, 80, "https://via.placeholder.com/300x300.png?text=Vitamin+C", "PharmaCare", "AVAILABLE", false, null, vitamin));
                medicines.save(new Medicine(null, "Cough Syrup", "Soothing cough syrup.", 95.0, 60, "https://via.placeholder.com/300x300.png?text=Cough+Syrup", "PharmaCare", "AVAILABLE", false, null, cold));
            }
        };
    }
}
