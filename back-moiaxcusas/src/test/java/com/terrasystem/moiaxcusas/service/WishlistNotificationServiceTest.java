package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.entity.Product;
import com.terrasystem.moiaxcusas.entity.User;
import com.terrasystem.moiaxcusas.entity.WishlistItem;
import com.terrasystem.moiaxcusas.repository.WishlistItemRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class WishlistNotificationServiceTest {

    @Mock private WishlistItemRepository wishlistItemRepository;
    @Mock private EmailService emailService;

    @InjectMocks
    private WishlistNotificationService wishlistNotificationService;

    @Test
    void notifyPriceDropEmailsEveryUserWithTheProductInTheirWishlist() {
        UUID productId = UUID.randomUUID();
        Product product = Product.builder().id(productId).name("Halteres").price(new BigDecimal("149.00")).build();
        User jane = User.builder().name("Jane").email("jane@example.com").build();
        User bob = User.builder().name("Bob").email("bob@example.com").build();
        WishlistItem item1 = WishlistItem.builder().user(jane).product(product).build();
        WishlistItem item2 = WishlistItem.builder().user(bob).product(product).build();
        when(wishlistItemRepository.findByProductId(productId)).thenReturn(List.of(item1, item2));

        wishlistNotificationService.notifyPriceDrop(product, new BigDecimal("189.00"));

        verify(emailService).send(eq("jane@example.com"), any(), any());
        verify(emailService).send(eq("bob@example.com"), any(), any());
    }

    @Test
    void notifyPriceDropDoesNothingWhenNobodyHasItInTheWishlist() {
        UUID productId = UUID.randomUUID();
        Product product = Product.builder().id(productId).name("Halteres").price(new BigDecimal("149.00")).build();
        when(wishlistItemRepository.findByProductId(productId)).thenReturn(List.of());

        wishlistNotificationService.notifyPriceDrop(product, new BigDecimal("189.00"));

        verifyNoInteractions(emailService);
    }
}
