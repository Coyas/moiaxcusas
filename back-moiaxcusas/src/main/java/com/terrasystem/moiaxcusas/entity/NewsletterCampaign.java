package com.terrasystem.moiaxcusas.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "newsletter_campaigns")
@Getter @Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NewsletterCampaign {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String subject;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String body;

    @Column(name = "recipient_count", nullable = false)
    private int recipientCount;

    @Column(name = "coupon_code")
    private String couponCode;

    @Column(name = "sent_at", nullable = false, updatable = false)
    private Instant sentAt;

    @PrePersist
    protected void onCreate() {
        if (sentAt == null) sentAt = Instant.now();
    }
}
