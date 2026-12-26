package com.pharmacy.website.exception;

import java.util.LinkedHashMap;
import java.util.Map;

// Thrown when submitted data is invalid. Carries one message per field so the
// frontend can show each message next to the right input.
public class ValidationException extends RuntimeException {

    private final Map<String, String> errors;

    public ValidationException(Map<String, String> errors) {
        super(errors.values().iterator().next());
        this.errors = new LinkedHashMap<>(errors);
    }

    public ValidationException(String field, String message) {
        this(singleError(field, message));
    }

    private static Map<String, String> singleError(String field, String message) {
        Map<String, String> map = new LinkedHashMap<>();
        map.put(field, message);
        return map;
    }

    public Map<String, String> getErrors() {
        return errors;
    }
}
