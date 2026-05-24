package com.terrasystem.moiaxcusas.repository;

import com.terrasystem.moiaxcusas.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CategoryRepository extends JpaRepository<Category, UUID> {
    List<Category> findByParentIsNull();
    Optional<Category> findBySlug(String slug);
    boolean existsBySlug(String slug);
}
