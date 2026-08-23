package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.dto.product.ProductRequest;
import com.terrasystem.moiaxcusas.entity.Product;
import com.terrasystem.moiaxcusas.repository.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock private ProductRepository productRepository;
    @Mock private CategoryRepository categoryRepository;
    @Mock private ReviewRepository reviewRepository;
    @Mock private ProductVariantRepository productVariantRepository;
    @Mock private StockNotificationService stockNotificationService;
    @Mock private WishlistNotificationService wishlistNotificationService;

    @InjectMocks
    private ProductService productService;

    @Test
    void updateTriggersBackInStockNotificationWhenStockGoesFromZeroToPositive() {
        UUID productId = UUID.randomUUID();
        Product product = Product.builder().id(productId).name("Halteres").price(BigDecimal.TEN).stock(0).build();
        when(productRepository.findById(productId)).thenReturn(Optional.of(product));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        productService.update(productId, new ProductRequest("Halteres", null, BigDecimal.TEN, 5, null));

        verify(stockNotificationService).notifyBackInStock(product);
    }

    @Test
    void updateDoesNotTriggerBackInStockNotificationWhenStockWasAlreadyPositive() {
        UUID productId = UUID.randomUUID();
        Product product = Product.builder().id(productId).name("Halteres").price(BigDecimal.TEN).stock(3).build();
        when(productRepository.findById(productId)).thenReturn(Optional.of(product));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        productService.update(productId, new ProductRequest("Halteres", null, BigDecimal.TEN, 5, null));

        verify(stockNotificationService, never()).notifyBackInStock(any());
    }

    @Test
    void updateTriggersPriceDropNotificationWhenPriceDecreases() {
        UUID productId = UUID.randomUUID();
        Product product = Product.builder().id(productId).name("Halteres").price(new BigDecimal("189.00")).stock(5).build();
        when(productRepository.findById(productId)).thenReturn(Optional.of(product));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        productService.update(productId, new ProductRequest("Halteres", null, new BigDecimal("149.00"), 5, null));

        verify(wishlistNotificationService).notifyPriceDrop(product, new BigDecimal("189.00"));
    }

    @Test
    void updateDoesNotTriggerPriceDropNotificationWhenPriceIncreasesOrStaysTheSame() {
        UUID productId = UUID.randomUUID();
        Product product = Product.builder().id(productId).name("Halteres").price(new BigDecimal("149.00")).stock(5).build();
        when(productRepository.findById(productId)).thenReturn(Optional.of(product));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        productService.update(productId, new ProductRequest("Halteres", null, new BigDecimal("189.00"), 5, null));

        verify(wishlistNotificationService, never()).notifyPriceDrop(any(), any());
    }
}
