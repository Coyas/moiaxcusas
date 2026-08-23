package com.terrasystem.moiaxcusas.controller;

import com.terrasystem.moiaxcusas.dto.product.*;
import com.terrasystem.moiaxcusas.dto.stock.NotifyMeRequest;
import com.terrasystem.moiaxcusas.service.ProductService;
import com.terrasystem.moiaxcusas.service.StockNotificationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    private final StockNotificationService stockNotificationService;

    @GetMapping
    public ResponseEntity<Page<ProductResponse>> findAll(
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            Pageable pageable) {
        return ResponseEntity.ok(productService.findAll(minPrice, maxPrice, pageable));
    }

    @GetMapping("/search")
    public ResponseEntity<Page<ProductResponse>> search(
            @RequestParam String q,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            Pageable pageable) {
        return ResponseEntity.ok(productService.search(q, minPrice, maxPrice, pageable));
    }

    @GetMapping("/category/{categoryId}")
    public ResponseEntity<Page<ProductResponse>> findByCategory(
            @PathVariable UUID categoryId,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            Pageable pageable) {
        return ResponseEntity.ok(productService.findByCategory(categoryId, minPrice, maxPrice, pageable));
    }

    @GetMapping("/featured")
    public ResponseEntity<List<ProductResponse>> findFeatured(@RequestParam(defaultValue = "8") int limit) {
        return ResponseEntity.ok(productService.findFeatured(limit));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductResponse> findById(@PathVariable UUID id) {
        return ResponseEntity.ok(productService.findById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ProductResponse> create(@Valid @RequestBody ProductRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.create(req));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ProductResponse> update(@PathVariable UUID id, @Valid @RequestBody ProductRequest req) {
        return ResponseEntity.ok(productService.update(id, req));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        productService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/featured")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ProductResponse> setFeatured(@PathVariable UUID id, @RequestParam boolean featured) {
        return ResponseEntity.ok(productService.setFeatured(id, featured));
    }

    @PostMapping("/bulk-update")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> bulkUpdate(@Valid @RequestBody BulkProductUpdateRequest req) {
        productService.bulkUpdate(req);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/notify-me")
    public ResponseEntity<Void> notifyMe(@PathVariable UUID id, @Valid @RequestBody NotifyMeRequest req) {
        stockNotificationService.register(id, req.email());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/variants")
    public ResponseEntity<List<VariantResponse>> findVariants(@PathVariable UUID id) {
        return ResponseEntity.ok(productService.findVariants(id));
    }

    @PostMapping("/{id}/variants")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<VariantResponse> addVariant(@PathVariable UUID id, @Valid @RequestBody VariantRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.addVariant(id, req));
    }

    @PutMapping("/{id}/variants/{variantId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<VariantResponse> updateVariant(
            @PathVariable UUID id, @PathVariable UUID variantId, @Valid @RequestBody VariantRequest req) {
        return ResponseEntity.ok(productService.updateVariant(id, variantId, req));
    }

    @DeleteMapping("/{id}/variants/{variantId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteVariant(@PathVariable UUID id, @PathVariable UUID variantId) {
        productService.deleteVariant(id, variantId);
        return ResponseEntity.noContent().build();
    }
}
