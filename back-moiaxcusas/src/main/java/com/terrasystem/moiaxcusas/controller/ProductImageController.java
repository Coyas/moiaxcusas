package com.terrasystem.moiaxcusas.controller;

import com.terrasystem.moiaxcusas.dto.product.ProductImageResponse;
import com.terrasystem.moiaxcusas.entity.Product;
import com.terrasystem.moiaxcusas.entity.ProductImage;
import com.terrasystem.moiaxcusas.exception.ResourceNotFoundException;
import com.terrasystem.moiaxcusas.repository.ProductImageRepository;
import com.terrasystem.moiaxcusas.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductImageController {

    private final ProductRepository productRepository;
    private final ProductImageRepository productImageRepository;

    @Value("${app.upload.dir:/app/uploads}")
    private String uploadDir;

    @GetMapping("/{id}/images")
    public ResponseEntity<List<ProductImageResponse>> listImages(@PathVariable UUID id) {
        productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        return ResponseEntity.ok(
                productImageRepository.findByProductId(id).stream()
                        .map(i -> new ProductImageResponse(i.getId(), i.getUrl(), i.isPrimary()))
                        .toList()
        );
    }

    @PostMapping("/{id}/images")
    public ResponseEntity<ProductImageResponse> uploadImage(
            @PathVariable UUID id,
            @RequestParam("file") MultipartFile file) throws IOException {

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        String ext = getExtension(file.getOriginalFilename());
        String filename = UUID.randomUUID() + "." + ext;

        Path dir = Paths.get(uploadDir);
        Files.createDirectories(dir);
        Files.copy(file.getInputStream(), dir.resolve(filename), StandardCopyOption.REPLACE_EXISTING);

        boolean isPrimary = productImageRepository.findByProductId(id).isEmpty();
        ProductImage image = ProductImage.builder()
                .product(product)
                .url("/uploads/" + filename)
                .isPrimary(isPrimary)
                .build();

        ProductImage saved = productImageRepository.save(image);
        return ResponseEntity.ok(new ProductImageResponse(saved.getId(), saved.getUrl(), saved.isPrimary()));
    }

    @DeleteMapping("/images/{imageId}")
    public ResponseEntity<Void> deleteImage(@PathVariable UUID imageId) throws IOException {
        ProductImage image = productImageRepository.findById(imageId)
                .orElseThrow(() -> new ResourceNotFoundException("Image not found"));

        String filename = Paths.get(image.getUrl()).getFileName().toString();
        Path file = Paths.get(uploadDir, filename);
        Files.deleteIfExists(file);

        productImageRepository.delete(image);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/images/{imageId}/primary")
    public ResponseEntity<Void> setPrimary(@PathVariable UUID imageId) {
        ProductImage image = productImageRepository.findById(imageId)
                .orElseThrow(() -> new ResourceNotFoundException("Image not found"));

        productImageRepository.findByProductId(image.getProduct().getId())
                .forEach(i -> { i.setPrimary(false); productImageRepository.save(i); });

        image.setPrimary(true);
        productImageRepository.save(image);
        return ResponseEntity.noContent().build();
    }

    private String getExtension(String filename) {
        if (filename == null || !filename.contains(".")) return "jpg";
        return filename.substring(filename.lastIndexOf('.') + 1).toLowerCase();
    }
}
