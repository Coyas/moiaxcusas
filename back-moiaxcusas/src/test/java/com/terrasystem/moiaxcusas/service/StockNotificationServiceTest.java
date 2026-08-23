package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.entity.Product;
import com.terrasystem.moiaxcusas.entity.StockNotification;
import com.terrasystem.moiaxcusas.repository.ProductRepository;
import com.terrasystem.moiaxcusas.repository.StockNotificationRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class StockNotificationServiceTest {

    @Mock private StockNotificationRepository stockNotificationRepository;
    @Mock private ProductRepository productRepository;
    @Mock private EmailService emailService;

    @InjectMocks
    private StockNotificationService stockNotificationService;

    @Test
    void registerSavesANewRequestWhenNoneIsPending() {
        UUID productId = UUID.randomUUID();
        Product product = Product.builder().id(productId).name("Halteres").build();
        when(stockNotificationRepository.existsByProductIdAndEmailIgnoreCaseAndNotifiedAtIsNull(productId, "jane@example.com"))
                .thenReturn(false);
        when(productRepository.findById(productId)).thenReturn(Optional.of(product));

        stockNotificationService.register(productId, "jane@example.com");

        verify(stockNotificationRepository).save(argThat(n ->
                n.getProduct() == product && n.getEmail().equals("jane@example.com")));
    }

    @Test
    void registerIsIdempotentWhenARequestIsAlreadyPending() {
        UUID productId = UUID.randomUUID();
        when(stockNotificationRepository.existsByProductIdAndEmailIgnoreCaseAndNotifiedAtIsNull(productId, "jane@example.com"))
                .thenReturn(true);

        stockNotificationService.register(productId, "jane@example.com");

        verify(stockNotificationRepository, never()).save(any());
        verifyNoInteractions(productRepository);
    }

    @Test
    void notifyBackInStockEmailsEveryoneWaitingAndMarksThemNotified() {
        UUID productId = UUID.randomUUID();
        Product product = Product.builder().id(productId).name("Halteres").build();
        StockNotification n1 = StockNotification.builder().product(product).email("a@example.com").build();
        StockNotification n2 = StockNotification.builder().product(product).email("b@example.com").build();
        when(stockNotificationRepository.findByProductIdAndNotifiedAtIsNull(productId)).thenReturn(List.of(n1, n2));

        stockNotificationService.notifyBackInStock(product);

        verify(emailService).send(eq("a@example.com"), any(), any());
        verify(emailService).send(eq("b@example.com"), any(), any());
        verify(stockNotificationRepository).saveAll(anyList());
    }

    @Test
    void notifyBackInStockDoesNothingWhenNobodyIsWaiting() {
        UUID productId = UUID.randomUUID();
        Product product = Product.builder().id(productId).name("Halteres").build();
        when(stockNotificationRepository.findByProductIdAndNotifiedAtIsNull(productId)).thenReturn(List.of());

        stockNotificationService.notifyBackInStock(product);

        verifyNoInteractions(emailService);
        verify(stockNotificationRepository, never()).saveAll(anyList());
    }
}
