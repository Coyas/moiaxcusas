package com.terrasystem.moiaxcusas.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.terrasystem.moiaxcusas.AbstractIntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class OrderControllerIntegrationTest extends AbstractIntegrationTest {

    private static final String HALTERES_PRODUCT_ID = "b1000000-0000-0000-0000-000000000004"; // stock=8, price=189.00

    @Autowired
    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private String token;
    private String addressId;

    @BeforeEach
    void loginAndCreateAddress() throws Exception {
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"cliente@moiaxcusas.com","password":"password"}"""))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode loginJson = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        token = loginJson.get("token").asText();
        String userId = loginJson.get("userId").asText();

        MvcResult addressResult = mockMvc.perform(post("/api/users/" + userId + "/addresses")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"street":"Rua de Teste 1","city":"Lisboa","country":"Portugal","zipCode":"1000-001","isDefault":false}"""))
                .andExpect(status().isOk())
                .andReturn();
        addressId = objectMapper.readTree(addressResult.getResponse().getContentAsString()).get("id").asText();
    }

    @Test
    void createOrderSucceedsAndComputesTotal() throws Exception {
        String body = """
                {"addressId":"%s","items":[{"productId":"%s","quantity":1}],"paymentMethod":"CARD"}
                """.formatted(addressId, HALTERES_PRODUCT_ID);

        mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.total").value(189.00))
                .andExpect(jsonPath("$.items[0].productId").value(HALTERES_PRODUCT_ID))
                .andExpect(jsonPath("$.items[0].quantity").value(1));
    }

    @Test
    void createOrderWithInsufficientStockFails() throws Exception {
        String body = """
                {"addressId":"%s","items":[{"productId":"%s","quantity":999999}],"paymentMethod":"CARD"}
                """.formatted(addressId, HALTERES_PRODUCT_ID);

        mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("Stock insuficiente")));
    }

    @Test
    void createOrderWithoutAuthIsRejected() throws Exception {
        String body = """
                {"addressId":"%s","items":[{"productId":"%s","quantity":1}],"paymentMethod":"CARD"}
                """.formatted(addressId, HALTERES_PRODUCT_ID);

        mockMvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(result -> assertThat(result.getResponse().getStatus()).isIn(401, 403));
    }
}
