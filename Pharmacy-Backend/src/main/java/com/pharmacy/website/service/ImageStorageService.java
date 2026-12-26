

package com.pharmacy.website.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

    @Service
    public class ImageStorageService {

        private final Path uploadDirectory;

        public ImageStorageService(
                @Value("${app.upload.dir:uploads/medicines}") String uploadDir) {
            this.uploadDirectory = Paths.get(uploadDir)
                    .toAbsolutePath()
                    .normalize();
        }

        public String store(MultipartFile file) throws IOException {
            if (file == null || file.isEmpty()) {
                throw new IllegalArgumentException("Please select an image.");
            }

            String contentType = file.getContentType();

            if (contentType == null ||
                    !contentType.matches("image/(jpeg|png|webp)")) {
                throw new IllegalArgumentException(
                        "Only JPEG, PNG, and WebP images are allowed.");
            }

            if (file.getSize() > 5 * 1024 * 1024) {
                throw new IllegalArgumentException(
                        "Image size must not exceed 5 MB.");
            }

            Files.createDirectories(uploadDirectory);

            String originalName = StringUtils.cleanPath(
                    file.getOriginalFilename() == null
                            ? "image"
                            : file.getOriginalFilename());

            String extension = originalName.contains(".")
                    ? originalName.substring(originalName.lastIndexOf("."))
                    : "";

            String filename = UUID.randomUUID() + extension.toLowerCase();

            Path destination = uploadDirectory.resolve(filename).normalize();

            if (!destination.startsWith(uploadDirectory)) {
                throw new IllegalArgumentException("Invalid filename.");
            }

            Files.copy(file.getInputStream(), destination,
                    StandardCopyOption.REPLACE_EXISTING);

            return "/uploads/medicines/" + filename;
        }
    }
