package com.terrasystem.moiaxcusas.repository;

import com.terrasystem.moiaxcusas.entity.Order;
import com.terrasystem.moiaxcusas.entity.enums.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public interface OrderRepository extends JpaRepository<Order, UUID> {
    Page<Order> findByUserId(UUID userId, Pageable pageable);
    Page<Order> findByStatus(OrderStatus status, Pageable pageable);
    boolean existsByIdAndUserId(UUID id, UUID userId);

    /** Orders stuck in a state since before the cutoff, never yet reminded — candidates for an abandoned-cart email. */
    List<Order> findByStatusAndCreatedAtBeforeAndAbandonedReminderSentAtIsNull(OrderStatus status, Instant cutoff);

    /** [day, revenue, orderCount] per calendar day, orders not cancelled, since a given instant. */
    @Query(value = """
            SELECT CAST(o.created_at AS date) AS day, SUM(o.total) AS revenue, COUNT(*) AS order_count
            FROM orders o
            WHERE o.status <> 'CANCELLED' AND o.created_at >= :since
            GROUP BY CAST(o.created_at AS date)
            ORDER BY day
            """, nativeQuery = true)
    List<Object[]> findDailyRevenueSince(@Param("since") Instant since);
}
