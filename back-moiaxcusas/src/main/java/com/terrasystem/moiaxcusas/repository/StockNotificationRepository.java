package com.terrasystem.moiaxcusas.repository;

import com.terrasystem.moiaxcusas.entity.StockNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface StockNotificationRepository extends JpaRepository<StockNotification, UUID> {
    boolean existsByProductIdAndEmailIgnoreCaseAndNotifiedAtIsNull(UUID productId, String email);
    List<StockNotification> findByProductIdAndNotifiedAtIsNull(UUID productId);
}
