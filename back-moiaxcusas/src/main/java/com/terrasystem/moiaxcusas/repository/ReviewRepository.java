package com.terrasystem.moiaxcusas.repository;

import com.terrasystem.moiaxcusas.entity.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.UUID;

public interface ReviewRepository extends JpaRepository<Review, UUID> {
    Page<Review> findByProductIdAndApprovedTrue(UUID productId, Pageable pageable);
    Page<Review> findByUserId(UUID userId, Pageable pageable);
    Page<Review> findByApprovedFalse(Pageable pageable);
    boolean existsByUserIdAndProductId(UUID userId, UUID productId);

    /** Bulk average rating + review count per product, for a batch of product ids (used to render product listings). */
    @Query("""
            SELECT r.product.id AS productId, AVG(r.rating) AS avgRating, COUNT(r) AS reviewCount
            FROM Review r
            WHERE r.product.id IN :productIds AND r.approved = true
            GROUP BY r.product.id
            """)
    List<ProductRatingSummary> findRatingSummaries(@Param("productIds") List<UUID> productIds);

    interface ProductRatingSummary {
        UUID getProductId();
        Double getAvgRating();
        Long getReviewCount();
    }
}
