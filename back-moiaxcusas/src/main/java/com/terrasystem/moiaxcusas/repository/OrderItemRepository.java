package com.terrasystem.moiaxcusas.repository;

import com.terrasystem.moiaxcusas.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public interface OrderItemRepository extends JpaRepository<OrderItem, UUID> {

    /** [productId, productName, unitsSold, revenue] for orders not cancelled, since a given instant. */
    @Query(value = """
            SELECT oi.product_id AS product_id, p.name AS product_name,
                   SUM(oi.quantity) AS units_sold, SUM(oi.quantity * oi.unit_price) AS revenue
            FROM order_items oi
            JOIN orders o ON o.id = oi.order_id
            JOIN products p ON p.id = oi.product_id
            WHERE o.status <> 'CANCELLED' AND o.created_at >= :since
            GROUP BY oi.product_id, p.name
            ORDER BY revenue DESC
            LIMIT :limit
            """, nativeQuery = true)
    List<Object[]> findTopProductsSince(@Param("since") Instant since, @Param("limit") int limit);
}
