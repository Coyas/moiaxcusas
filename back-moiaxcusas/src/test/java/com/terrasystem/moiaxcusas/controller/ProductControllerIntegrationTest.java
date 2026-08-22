package com.terrasystem.moiaxcusas.controller;

import com.terrasystem.moiaxcusas.AbstractIntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class ProductControllerIntegrationTest extends AbstractIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    private static final String SEEDED_PRODUCT_ID = "b1000000-0000-0000-0000-000000000001";

    @Test
    void listProductsIsPublicAndPaged() throws Exception {
        mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.totalElements").value(org.hamcrest.Matchers.greaterThanOrEqualTo(4)));
    }

    @Test
    void getSeededProductById() throws Exception {
        mockMvc.perform(get("/api/products/" + SEEDED_PRODUCT_ID))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Smartphone XPro 128GB"));
    }

    @Test
    void getUnknownProductReturnsNotFound() throws Exception {
        mockMvc.perform(get("/api/products/" + UUID.randomUUID()))
                .andExpect(status().isNotFound());
    }

    @Test
    void searchProductsByName() throws Exception {
        mockMvc.perform(get("/api/products/search").param("q", "Smartphone"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].name").value("Smartphone XPro 128GB"));
    }
}
