package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.entity.Order;
import com.terrasystem.moiaxcusas.entity.enums.OrderStatus;
import com.terrasystem.moiaxcusas.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

/**
 * There's no separate payment step yet (Order creation is the sole commitment point in
 * checkout), so an "abandoned cart" here is simply an order stuck in PENDING past the
 * threshold — that's the closest equivalent until a real payment flow exists.
 */
@Service
@RequiredArgsConstructor
public class AbandonedCartService {

    private final OrderRepository orderRepository;
    private final OrderNotificationService orderNotificationService;

    @Value("${app.marketing.abandoned-cart-hours:24}")
    private int abandonedCartHours;

    @Scheduled(cron = "${app.marketing.abandoned-cart-cron:0 0 * * * *}")
    @Transactional
    public void sendReminders() {
        Instant cutoff = Instant.now().minus(abandonedCartHours, ChronoUnit.HOURS);
        List<Order> abandoned = orderRepository
                .findByStatusAndCreatedAtBeforeAndAbandonedReminderSentAtIsNull(OrderStatus.PENDING, cutoff);
        Instant now = Instant.now();
        for (Order order : abandoned) {
            orderNotificationService.abandonedCartReminder(order);
            order.setAbandonedReminderSentAt(now);
        }
        orderRepository.saveAll(abandoned);
    }
}
