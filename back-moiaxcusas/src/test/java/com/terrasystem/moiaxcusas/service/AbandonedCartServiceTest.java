package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.entity.Order;
import com.terrasystem.moiaxcusas.entity.enums.OrderStatus;
import com.terrasystem.moiaxcusas.repository.OrderRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AbandonedCartServiceTest {

    @Mock private OrderRepository orderRepository;
    @Mock private OrderNotificationService orderNotificationService;

    @InjectMocks
    private AbandonedCartService abandonedCartService;

    @Test
    void sendRemindersEmailsEachAbandonedOrderAndStampsIt() {
        ReflectionTestUtils.setField(abandonedCartService, "abandonedCartHours", 24);
        Order order = Order.builder().id(UUID.randomUUID()).status(OrderStatus.PENDING)
                .total(BigDecimal.TEN).createdAt(Instant.now().minus(30, ChronoUnit.HOURS)).build();
        when(orderRepository.findByStatusAndCreatedAtBeforeAndAbandonedReminderSentAtIsNull(eq(OrderStatus.PENDING), any()))
                .thenReturn(List.of(order));

        abandonedCartService.sendReminders();

        verify(orderNotificationService).abandonedCartReminder(order);
        assertThat(order.getAbandonedReminderSentAt()).isNotNull();
        verify(orderRepository).saveAll(anyList());
    }

    @Test
    void sendRemindersDoesNothingWhenNoOrdersAreAbandoned() {
        ReflectionTestUtils.setField(abandonedCartService, "abandonedCartHours", 24);
        when(orderRepository.findByStatusAndCreatedAtBeforeAndAbandonedReminderSentAtIsNull(eq(OrderStatus.PENDING), any()))
                .thenReturn(List.of());

        abandonedCartService.sendReminders();

        verifyNoInteractions(orderNotificationService);
    }
}
