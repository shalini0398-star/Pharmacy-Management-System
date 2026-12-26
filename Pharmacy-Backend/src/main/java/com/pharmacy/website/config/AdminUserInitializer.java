package com.pharmacy.website.config;

import com.pharmacy.website.entity.User;
import com.pharmacy.website.enums.Role;
import com.pharmacy.website.repository.UserRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AdminUserInitializer {

    @Bean
    CommandLineRunner seedUsers(
            UserRepository repo,
            PasswordEncoder encoder
    ) {
        return args -> {

            String username = System.getenv("ADMIN_USERNAME");
            String password = System.getenv("ADMIN_PASSWORD");

            if (username == null || username.isBlank() || password == null || password.isBlank()) {
                System.out.println("Admin creation skipped: credentials not configured.");
                return;
            }

            if (repo.findByUsername(username).isEmpty()) {

                User admin = User.builder()
                        .username(username)
                        .password(encoder.encode(password))
                        .email("admin@pharmacy.local")
                        .mobileNumber("999999999")
                        .fullName("Pharmacy Admin")
                        .address("Pharmacy Admin Office")
                        .role(Role.ADMIN)
                        .build();

                repo.save(admin);

                System.out.println("Admin user created successfully!");
            }
        };
    }
}
