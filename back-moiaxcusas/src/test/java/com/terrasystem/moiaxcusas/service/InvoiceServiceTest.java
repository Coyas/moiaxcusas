package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.dto.invoice.InvoiceResponse;
import com.terrasystem.moiaxcusas.entity.Invoice;
import com.terrasystem.moiaxcusas.entity.Order;
import com.terrasystem.moiaxcusas.entity.User;
import com.terrasystem.moiaxcusas.entity.enums.InvoiceStatus;
import com.terrasystem.moiaxcusas.repository.InvoiceRepository;
import com.terrasystem.moiaxcusas.repository.OrderRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.ZoneId;
import java.time.temporal.ChronoField;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class InvoiceServiceTest {

    @Mock private InvoiceRepository invoiceRepository;
    @Mock private OrderRepository orderRepository;

    @InjectMocks
    private InvoiceService invoiceService;

    @BeforeEach
    void setTaxRate() {
        ReflectionTestUtils.setField(invoiceService, "defaultTaxRate", new BigDecimal("23.00"));
    }

    @Test
    void generateForOrderComputesNetAndTaxFromGrossInclusivePrice() {
        UUID orderId = UUID.randomUUID();
        User user = User.builder().id(UUID.randomUUID()).name("Jane Doe").build();
        Order order = Order.builder().id(orderId).user(user).total(new BigDecimal("123.00")).build();

        when(invoiceRepository.findByOrderId(orderId)).thenReturn(Optional.empty());
        when(orderRepository.findById(orderId)).thenReturn(Optional.of(order));
        when(invoiceRepository.nextInvoiceNumber()).thenReturn(1L);
        when(invoiceRepository.save(any(Invoice.class))).thenAnswer(inv -> inv.getArgument(0));

        InvoiceResponse response = invoiceService.generateForOrder(orderId);

        int year = Instant.now().atZone(ZoneId.of("Europe/Lisbon")).get(ChronoField.YEAR);
        assertThat(response.netAmount()).isEqualByComparingTo("100.00");
        assertThat(response.taxAmount()).isEqualByComparingTo("23.00");
        assertThat(response.grossAmount()).isEqualByComparingTo("123.00");
        assertThat(response.number()).isEqualTo("FT " + year + "/1");
        assertThat(response.customerName()).isEqualTo("Jane Doe");
    }

    @Test
    void generateForOrderIsIdempotent() {
        UUID orderId = UUID.randomUUID();
        Invoice existing = Invoice.builder()
                .id(UUID.randomUUID())
                .order(Order.builder().id(orderId).build())
                .number("FT 2026/1")
                .netAmount(BigDecimal.TEN).taxAmount(BigDecimal.ONE).grossAmount(BigDecimal.valueOf(11))
                .taxRate(new BigDecimal("23.00"))
                .customerName("Jane Doe")
                .status(InvoiceStatus.ISSUED)
                .build();

        when(invoiceRepository.findByOrderId(orderId)).thenReturn(Optional.of(existing));

        InvoiceResponse response = invoiceService.generateForOrder(orderId);

        assertThat(response.number()).isEqualTo("FT 2026/1");
        verify(orderRepository, never()).findById(any());
        verify(invoiceRepository, never()).nextInvoiceNumber();
        verify(invoiceRepository, never()).save(any());
    }
}
