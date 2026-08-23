package com.terrasystem.moiaxcusas.repository;

import com.terrasystem.moiaxcusas.entity.NewsletterSubscriber;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface NewsletterSubscriberRepository extends JpaRepository<NewsletterSubscriber, UUID> {
    Optional<NewsletterSubscriber> findByEmailIgnoreCase(String email);
    List<NewsletterSubscriber> findByActiveTrue();
    Page<NewsletterSubscriber> findAllByOrderByCreatedAtDesc(Pageable pageable);
}
