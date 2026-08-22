package com.terrasystem.moiaxcusas.repository;

import com.terrasystem.moiaxcusas.entity.ReturnRequest;
import com.terrasystem.moiaxcusas.entity.enums.ReturnStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface ReturnRequestRepository extends JpaRepository<ReturnRequest, UUID> {
    Optional<ReturnRequest> findByOrderId(UUID orderId);
    Page<ReturnRequest> findByStatus(ReturnStatus status, Pageable pageable);
    boolean existsByOrderId(UUID orderId);
}
