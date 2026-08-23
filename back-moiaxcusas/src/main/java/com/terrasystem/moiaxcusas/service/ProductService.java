package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.dto.product.*;
import com.terrasystem.moiaxcusas.entity.*;
import com.terrasystem.moiaxcusas.entity.enums.ProductStatus;
import com.terrasystem.moiaxcusas.exception.*;
import com.terrasystem.moiaxcusas.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;

import static com.terrasystem.moiaxcusas.repository.ProductSpecifications.*;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ReviewRepository reviewRepository;
    private final ProductVariantRepository productVariantRepository;
    private final StockNotificationService stockNotificationService;
    private final WishlistNotificationService wishlistNotificationService;

    @Transactional(readOnly = true)
    public Page<ProductResponse> findAll(BigDecimal minPrice, BigDecimal maxPrice, Pageable pageable) {
        Specification<Product> spec = Specification
                .where(hasStatus(ProductStatus.ACTIVE))
                .and(priceGte(minPrice))
                .and(priceLte(maxPrice));
        return toResponsePage(productRepository.findAll(spec, pageable));
    }

    @Transactional(readOnly = true)
    public Page<ProductResponse> search(String q, BigDecimal minPrice, BigDecimal maxPrice, Pageable pageable) {
        Specification<Product> spec = Specification
                .where(hasStatus(ProductStatus.ACTIVE))
                .and(nameContains(q))
                .and(priceGte(minPrice))
                .and(priceLte(maxPrice));
        return toResponsePage(productRepository.findAll(spec, pageable));
    }

    @Transactional(readOnly = true)
    public Page<ProductResponse> findByCategory(UUID categoryId, BigDecimal minPrice, BigDecimal maxPrice, Pageable pageable) {
        Specification<Product> spec = Specification
                .where(hasStatus(ProductStatus.ACTIVE))
                .and(hasCategory(categoryId))
                .and(priceGte(minPrice))
                .and(priceLte(maxPrice));
        return toResponsePage(productRepository.findAll(spec, pageable));
    }

    @Transactional(readOnly = true)
    public ProductResponse findById(UUID id) {
        Product product = getProduct(id);
        Map<UUID, ReviewRepository.ProductRatingSummary> ratings = ratingsFor(List.of(product.getId()));
        Map<UUID, List<VariantResponse>> variants = variantsFor(List.of(product.getId()));
        return toResponse(product, ratings, variants);
    }

    @Transactional
    public ProductResponse create(ProductRequest req) {
        Category category = resolveCategory(req.categoryId());
        Product product = Product.builder()
                .name(req.name())
                .description(req.description())
                .price(req.price())
                .stock(req.stock())
                .category(category)
                .build();
        return toResponse(productRepository.save(product));
    }

    @Transactional
    public ProductResponse update(UUID id, ProductRequest req) {
        Product product = getProduct(id);
        int oldStock = product.getStock();
        BigDecimal oldPrice = product.getPrice();

        product.setName(req.name());
        product.setDescription(req.description());
        product.setPrice(req.price());
        product.setStock(req.stock());
        product.setCategory(resolveCategory(req.categoryId()));
        Product saved = productRepository.save(product);

        if (oldStock <= 0 && saved.getStock() > 0) {
            stockNotificationService.notifyBackInStock(saved);
        }
        if (saved.getPrice().compareTo(oldPrice) < 0) {
            wishlistNotificationService.notifyPriceDrop(saved, oldPrice);
        }

        return toResponse(saved);
    }

    @Transactional
    public void delete(UUID id) {
        Product product = getProduct(id);
        product.setStatus(ProductStatus.INACTIVE);
        productRepository.save(product);
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> findFeatured(int limit) {
        Specification<Product> spec = Specification.where(hasStatus(ProductStatus.ACTIVE)).and(isFeatured());
        List<Product> products = productRepository.findAll(spec, PageRequest.of(0, limit)).getContent();
        return toResponseList(products);
    }

    @Transactional
    public ProductResponse setFeatured(UUID id, boolean featured) {
        Product product = getProduct(id);
        product.setFeatured(featured);
        return toResponse(productRepository.save(product));
    }

    @Transactional
    public int bulkUpdate(BulkProductUpdateRequest req) {
        List<Product> products = productRepository.findAllById(req.productIds());
        ProductStatus newStatus = req.status() != null && !req.status().isBlank()
                ? ProductStatus.valueOf(req.status().toUpperCase())
                : null;
        Category newCategory = req.categoryId() != null ? resolveCategory(req.categoryId()) : null;
        for (Product product : products) {
            if (newStatus != null) product.setStatus(newStatus);
            if (req.categoryId() != null) product.setCategory(newCategory);
        }
        productRepository.saveAll(products);
        return products.size();
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> toResponseList(List<Product> products) {
        List<UUID> ids = products.stream().map(Product::getId).toList();
        Map<UUID, ReviewRepository.ProductRatingSummary> ratings = ratingsFor(ids);
        Map<UUID, List<VariantResponse>> variants = variantsFor(ids);
        return products.stream().map(p -> toResponse(p, ratings, variants)).toList();
    }

    @Transactional(readOnly = true)
    public List<VariantResponse> findVariants(UUID productId) {
        return productVariantRepository.findByProductId(productId).stream().map(this::toVariantResponse).toList();
    }

    @Transactional
    public VariantResponse addVariant(UUID productId, VariantRequest req) {
        Product product = getProduct(productId);
        ProductVariant variant = ProductVariant.builder()
                .product(product)
                .name(req.name())
                .priceOverride(req.priceOverride())
                .stock(req.stock())
                .build();
        return toVariantResponse(productVariantRepository.save(variant));
    }

    @Transactional
    public VariantResponse updateVariant(UUID productId, UUID variantId, VariantRequest req) {
        ProductVariant variant = getVariant(productId, variantId);
        variant.setName(req.name());
        variant.setPriceOverride(req.priceOverride());
        variant.setStock(req.stock());
        return toVariantResponse(productVariantRepository.save(variant));
    }

    @Transactional
    public void deleteVariant(UUID productId, UUID variantId) {
        ProductVariant variant = getVariant(productId, variantId);
        productVariantRepository.delete(variant);
    }

    private ProductVariant getVariant(UUID productId, UUID variantId) {
        ProductVariant variant = productVariantRepository.findById(variantId)
                .orElseThrow(() -> new ResourceNotFoundException("Variant not found"));
        if (!variant.getProduct().getId().equals(productId)) {
            throw new ResourceNotFoundException("Variant not found");
        }
        return variant;
    }

    private Category resolveCategory(UUID categoryId) {
        if (categoryId == null) return null;
        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
    }

    private Product getProduct(UUID id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
    }

    private Page<ProductResponse> toResponsePage(Page<Product> page) {
        List<UUID> ids = page.getContent().stream().map(Product::getId).toList();
        Map<UUID, ReviewRepository.ProductRatingSummary> ratings = ratingsFor(ids);
        Map<UUID, List<VariantResponse>> variants = variantsFor(ids);
        return page.map(p -> toResponse(p, ratings, variants));
    }

    private Map<UUID, ReviewRepository.ProductRatingSummary> ratingsFor(List<UUID> productIds) {
        if (productIds.isEmpty()) return Map.of();
        return reviewRepository.findRatingSummaries(productIds).stream()
                .collect(java.util.stream.Collectors.toMap(
                        ReviewRepository.ProductRatingSummary::getProductId, Function.identity()));
    }

    private Map<UUID, List<VariantResponse>> variantsFor(List<UUID> productIds) {
        if (productIds.isEmpty()) return Map.of();
        return productVariantRepository.findByProductIdIn(productIds).stream()
                .collect(java.util.stream.Collectors.groupingBy(
                        v -> v.getProduct().getId(),
                        java.util.stream.Collectors.mapping(this::toVariantResponse, java.util.stream.Collectors.toList())));
    }

    private VariantResponse toVariantResponse(ProductVariant v) {
        return new VariantResponse(v.getId(), v.getName(), v.getPriceOverride(), v.getStock());
    }

    private ProductResponse toResponse(Product p) {
        return toResponse(p, Map.of(), Map.of());
    }

    private ProductResponse toResponse(
            Product p,
            Map<UUID, ReviewRepository.ProductRatingSummary> ratings,
            Map<UUID, List<VariantResponse>> variants) {
        List<String> imageUrls = p.getImages() != null
                ? p.getImages().stream().map(ProductImage::getUrl).toList()
                : List.of();
        ReviewRepository.ProductRatingSummary summary = ratings.get(p.getId());
        return new ProductResponse(
                p.getId(), p.getName(), p.getDescription(), p.getPrice(), p.getStock(),
                p.getStatus().name(),
                p.getCategory() != null ? p.getCategory().getId() : null,
                p.getCategory() != null ? p.getCategory().getName() : null,
                imageUrls, p.getCreatedAt(),
                summary != null ? summary.getAvgRating() : null,
                summary != null ? summary.getReviewCount() : null,
                p.isFeatured(),
                variants.getOrDefault(p.getId(), List.of()));
    }
}
