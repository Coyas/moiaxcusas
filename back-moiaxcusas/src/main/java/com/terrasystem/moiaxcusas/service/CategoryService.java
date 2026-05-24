package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.dto.category.*;
import com.terrasystem.moiaxcusas.entity.Category;
import com.terrasystem.moiaxcusas.exception.*;
import com.terrasystem.moiaxcusas.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;

    @Transactional(readOnly = true)
    public List<CategoryResponse> findAll() {
        return categoryRepository.findByParentIsNull().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public CategoryResponse findById(UUID id) {
        return toResponse(getCategory(id));
    }

    @Transactional
    public CategoryResponse create(CategoryRequest req) {
        if (categoryRepository.existsBySlug(req.slug())) {
            throw new BusinessException("Slug already in use");
        }
        Category parent = req.parentId() != null ? getCategory(req.parentId()) : null;
        Category category = Category.builder()
                .name(req.name())
                .slug(req.slug())
                .parent(parent)
                .build();
        return toResponse(categoryRepository.save(category));
    }

    @Transactional
    public CategoryResponse update(UUID id, CategoryRequest req) {
        Category category = getCategory(id);
        Category parent = req.parentId() != null ? getCategory(req.parentId()) : null;
        category.setName(req.name());
        category.setSlug(req.slug());
        category.setParent(parent);
        return toResponse(categoryRepository.save(category));
    }

    @Transactional
    public void delete(UUID id) {
        if (!categoryRepository.existsById(id)) throw new ResourceNotFoundException("Category not found");
        categoryRepository.deleteById(id);
    }

    private Category getCategory(UUID id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
    }

    private CategoryResponse toResponse(Category c) {
        List<CategoryResponse> children = c.getChildren() != null
                ? c.getChildren().stream().map(this::toResponse).toList()
                : List.of();
        return new CategoryResponse(
                c.getId(), c.getName(), c.getSlug(),
                c.getParent() != null ? c.getParent().getId() : null,
                children);
    }
}
