package com.terrasystem.moiaxcusas.repository;

import com.terrasystem.moiaxcusas.entity.Invoice;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface InvoiceRepository extends JpaRepository<Invoice, UUID> {

    Optional<Invoice> findByOrderId(UUID orderId);

    boolean existsByOrderId(UUID orderId);

    Page<Invoice> findAll(Pageable pageable);

    @Query(value = "SELECT nextval('invoice_number_seq')", nativeQuery = true)
    long nextInvoiceNumber();

    @Query("SELECT i FROM Invoice i WHERE i.order.user.id = :userId")
    Page<Invoice> findByOrderUserId(@Param("userId") UUID userId, Pageable pageable);
}
