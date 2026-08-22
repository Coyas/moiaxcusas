package com.terrasystem.moiaxcusas.repository;

import com.terrasystem.moiaxcusas.entity.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.UUID;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, UUID> {
    List<ProductVariant> findByProductId(UUID productId);
    List<ProductVariant> findByProductIdIn(List<UUID> productIds);

    /** Atomically decrements variant stock only if enough is available; returns rows affected (0 = insufficient stock). */
    @Modifying
    @Query("UPDATE ProductVariant v SET v.stock = v.stock - :qty WHERE v.id = :id AND v.stock >= :qty")
    int decrementStock(@Param("id") UUID id, @Param("qty") int qty);
}
