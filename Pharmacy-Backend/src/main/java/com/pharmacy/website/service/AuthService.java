package com.pharmacy.website.service;

import com.pharmacy.website.dto.PasswordChangeRequest;
import com.pharmacy.website.dto.ProfileUpdateRequest;
import com.pharmacy.website.dto.RegisterRequest;
import com.pharmacy.website.dto.UserDTO;
import com.pharmacy.website.entity.User;
import com.pharmacy.website.enums.Role;
import com.pharmacy.website.exception.ValidationException;
import com.pharmacy.website.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.regex.Pattern;

@Service
public class AuthService {

    private static final Pattern USERNAME = Pattern.compile("^[A-Za-z0-9_.]{3,30}$");
    private static final Pattern EMAIL = Pattern.compile("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$");
    private static final Pattern MOBILE = Pattern.compile("^[6-9][0-9]{9}$");

    private final UserRepository repo;
    private final PasswordEncoder enc;

    public AuthService(UserRepository repo, PasswordEncoder enc) {
        this.repo = repo;
        this.enc = enc;
    }

    // ------------------------------------------------------------
    // REGISTER
    // ------------------------------------------------------------

    @Transactional
    public String register(RegisterRequest r) {

        String username = clean(r.getUsername());
        String email = clean(r.getEmail()).toLowerCase();
        String fullName = clean(r.getFullName());
        String mobile = normalizeMobile(r.getMobileNumber());
        String address = clean(r.getAddress());
        String password = r.getPassword() == null ? "" : r.getPassword();

        Map<String, String> errors = new LinkedHashMap<>();

        // username
        if (username.isEmpty()) {
            errors.put("username", "Username is required");
        } else if (!USERNAME.matcher(username).matches()) {
            errors.put("username",
                    "Username must be 3-30 characters: letters, numbers, dot or underscore");
        } else if (repo.existsByUsernameIgnoreCase(username)) {
            errors.put("username", "This username is already taken");
        }

        // the other profile fields (same rules as the profile page)
        validateProfileFields(errors, null, fullName, email, mobile, address);

        // password
        String passwordError = passwordError(password);
        if (passwordError != null) {
            errors.put("password", passwordError);
        }

        if (!errors.isEmpty()) {
            throw new ValidationException(errors);
        }

        User user = User.builder()
                .username(username)
                .email(email)
                .password(enc.encode(password))
                .mobileNumber(mobile)
                .fullName(fullName)
                .address(address)
                .role(Role.USER)
                .build();

        repo.save(user);

        return "Registration successful";
    }

    // ------------------------------------------------------------
    // PROFILE
    // ------------------------------------------------------------

    @Transactional
    public UserDTO updateProfile(String username, ProfileUpdateRequest r) {

        User user = repo.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String email = clean(r.getEmail()).toLowerCase();
        String fullName = clean(r.getFullName());
        String mobile = normalizeMobile(r.getMobileNumber());
        String address = clean(r.getAddress());

        Map<String, String> errors = new LinkedHashMap<>();

        validateProfileFields(errors, user.getId(), fullName, email, mobile, address);

        if (!errors.isEmpty()) {
            throw new ValidationException(errors);
        }

        user.setFullName(fullName);
        user.setEmail(email);
        user.setMobileNumber(mobile);
        user.setAddress(address);

        return dto(repo.save(user));
    }

    @Transactional
    public void changePassword(String username, PasswordChangeRequest r) {

        User user = repo.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String current = r.getCurrentPassword() == null ? "" : r.getCurrentPassword();
        String next = r.getNewPassword() == null ? "" : r.getNewPassword();

        if (!enc.matches(current, user.getPassword())) {
            throw new ValidationException("currentPassword", "Current password is incorrect");
        }

        String passwordError = passwordError(next);

        if (passwordError != null) {
            throw new ValidationException("newPassword", passwordError);
        }

        if (enc.matches(next, user.getPassword())) {
            throw new ValidationException(
                    "newPassword", "New password must be different from the current one");
        }

        user.setPassword(enc.encode(next));
        repo.save(user);
    }

    // ------------------------------------------------------------
    // LIVE AVAILABILITY CHECK (register form)
    // ------------------------------------------------------------

    public Map<String, Boolean> availability(String username, String email, String mobile) {

        Map<String, Boolean> result = new LinkedHashMap<>();

        if (username != null && !username.isBlank()) {
            result.put("usernameTaken", repo.existsByUsernameIgnoreCase(username.trim()));
        }

        if (email != null && !email.isBlank()) {
            result.put("emailTaken", repo.existsByEmailIgnoreCase(email.trim()));
        }

        String normalizedMobile = normalizeMobile(mobile);

        if (!normalizedMobile.isEmpty()) {
            result.put("mobileTaken", repo.existsByMobileNumber(normalizedMobile));
        }

        return result;
    }

    // ------------------------------------------------------------
    // HELPERS
    // ------------------------------------------------------------

    private void validateProfileFields(
            Map<String, String> errors,
            Long currentUserId,
            String fullName,
            String email,
            String mobile,
            String address) {

        // full name
        if (fullName.length() < 2) {
            errors.put("fullName", "Please enter your full name");
        } else if (fullName.length() > 100) {
            errors.put("fullName", "Full name is too long");
        }

        // email
        if (email.isEmpty()) {
            errors.put("email", "Email is required");
        } else if (email.length() > 150 || !EMAIL.matcher(email).matches()) {
            errors.put("email", "Please enter a valid email address");
        } else {
            boolean taken = currentUserId == null
                    ? repo.existsByEmailIgnoreCase(email)
                    : repo.existsByEmailIgnoreCaseAndIdNot(email, currentUserId);

            if (taken) {
                errors.put("email", "This email is already registered");
            }
        }

        // mobile
        if (mobile.isEmpty()) {
            errors.put("mobileNumber", "Mobile number is required");
        } else if (!MOBILE.matcher(mobile).matches()) {
            errors.put("mobileNumber", "Enter a valid 10 digit mobile number");
        } else {
            boolean taken = currentUserId == null
                    ? repo.existsByMobileNumber(mobile)
                    : repo.existsByMobileNumberAndIdNot(mobile, currentUserId);

            if (taken) {
                errors.put("mobileNumber", "This mobile number is already registered");
            }
        }

        // delivery address
        if (address.length() < 10) {
            errors.put("address", "Please enter your full delivery address (at least 10 characters)");
        } else if (address.length() > 255) {
            errors.put("address", "Address must be 255 characters or less");
        }
    }

    // at least 8 characters, with a letter and a number (BCrypt reads at most 72 bytes)
    private String passwordError(String password) {

        if (password.length() < 8) {
            return "Password must be at least 8 characters";
        }

        if (password.length() > 72) {
            return "Password must be 72 characters or less";
        }

        boolean hasLetter = password.chars().anyMatch(Character::isLetter);
        boolean hasDigit = password.chars().anyMatch(Character::isDigit);

        if (!hasLetter || !hasDigit) {
            return "Password must contain at least one letter and one number";
        }

        return null;
    }

    private String clean(String value) {
        return value == null ? "" : value.trim();
    }

    // "+91 98765-43210" / "098765 43210" -> "9876543210"
    private String normalizeMobile(String value) {

        String digits = clean(value).replaceAll("[^0-9]", "");

        if (digits.length() == 12 && digits.startsWith("91")) {
            return digits.substring(2);
        }

        if (digits.length() == 11 && digits.startsWith("0")) {
            return digits.substring(1);
        }

        return digits;
    }

    public UserDTO dto(User u) {
        return UserDTO.builder()
                .id(u.getId())
                .username(u.getUsername())
                .email(u.getEmail())
                .mobileNumber(u.getMobileNumber())
                .fullName(u.getFullName())
                .address(u.getAddress())
                .role(u.getRole().name())
                .build();
    }
}
