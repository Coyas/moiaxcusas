package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.dto.order.ReturnRequestResponse;
import com.terrasystem.moiaxcusas.entity.Order;
import com.terrasystem.moiaxcusas.entity.ReturnRequest;
import com.terrasystem.moiaxcusas.entity.enums.OrderStatus;
import com.terrasystem.moiaxcusas.entity.enums.ReturnStatus;
import com.terrasystem.moiaxcusas.exception.BusinessException;
import com.terrasystem.moiaxcusas.exception.ResourceNotFoundException;
import com.terrasystem.moiaxcusas.repository.OrderRepository;
import com.terrasystem.moiaxcusas.repository.ReturnRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ReturnRequestService {

    private final ReturnRequestRepository returnRequestRepository;
    private final OrderRepository orderRepository;
    private final OrderService orderService;

    @Transactional
    public ReturnRequestResponse create(UUID userId, UUID orderId, String reason) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        if (!order.getUser().getId().equals(userId)) {
            throw new BusinessException("This order does not belong to you");
        }
        if (order.getStatus() != OrderStatus.DELIVERED) {
            throw new BusinessException("Only delivered orders can be returned");
        }
        if (returnRequestRepository.existsByOrderId(orderId)) {
            throw new BusinessException("A return request already exists for this order");
        }
        ReturnRequest request = ReturnRequest.builder().order(order).reason(reason).build();
        return toResponse(returnRequestRepository.save(request));
    }

    @Transactional(readOnly = true)
    public Optional<ReturnRequestResponse> findByOrder(UUID orderId) {
        return returnRequestRepository.findByOrderId(orderId).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<ReturnRequestResponse> findPending(Pageable pageable) {
        return returnRequestRepository.findByStatus(ReturnStatus.REQUESTED, pageable).map(this::toResponse);
    }

    @Transactional
    public ReturnRequestResponse approve(UUID id) {
        ReturnRequest request = getRequest(id);
        request.setStatus(ReturnStatus.APPROVED);
        request.setResolvedAt(Instant.now());
        orderService.updateStatus(request.getOrder().getId(), OrderStatus.REFUNDED.name());
        return toResponse(returnRequestRepository.save(request));
    }

    @Transactional
    public ReturnRequestResponse reject(UUID id) {
        ReturnRequest request = getRequest(id);
        request.setStatus(ReturnStatus.REJECTED);
        request.setResolvedAt(Instant.now());
        return toResponse(returnRequestRepository.save(request));
    }

    private ReturnRequest getRequest(UUID id) {
        return returnRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Return request not found"));
    }

    private ReturnRequestResponse toResponse(ReturnRequest r) {
        return new ReturnRequestResponse(
                r.getId(), r.getOrder().getId(), r.getReason(),
                r.getStatus().name(), r.getCreatedAt(), r.getResolvedAt());
    }
}
