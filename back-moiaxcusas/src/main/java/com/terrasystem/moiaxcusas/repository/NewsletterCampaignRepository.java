package com.terrasystem.moiaxcusas.repository;

import com.terrasystem.moiaxcusas.entity.NewsletterCampaign;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface NewsletterCampaignRepository extends JpaRepository<NewsletterCampaign, UUID> {
    Page<NewsletterCampaign> findAllByOrderBySentAtDesc(Pageable pageable);
}
