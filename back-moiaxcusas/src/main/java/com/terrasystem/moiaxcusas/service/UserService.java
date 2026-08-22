package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.dto.address.*;
import com.terrasystem.moiaxcusas.dto.user.*;
import com.terrasystem.moiaxcusas.entity.*;
import com.terrasystem.moiaxcusas.exception.BusinessException;
import com.terrasystem.moiaxcusas.exception.ResourceNotFoundException;
import com.terrasystem.moiaxcusas.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final PasswordEncoder passwordEncoder;

    public Page<UserResponse> findAll(Pageable pageable) {
        return userRepository.findAll(pageable).map(this::toResponse);
    }

    public UserResponse findById(UUID id) {
        return toResponse(getUser(id));
    }

    public UserResponse findByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return toResponse(user);
    }

    @Transactional
    public UserResponse update(UUID id, UpdateUserRequest req) {
        User user = getUser(id);
        user.setName(req.name());
        user.setPhone(req.phone());
        user.setNif(req.nif());
        return toResponse(userRepository.save(user));
    }

    @Transactional
    public void changePassword(UUID id, ChangePasswordRequest req) {
        User user = getUser(id);
        if (!passwordEncoder.matches(req.currentPassword(), user.getPasswordHash())) {
            throw new BusinessException("Password atual incorreta");
        }
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        userRepository.save(user);
    }

    @Transactional
    public void delete(UUID id) {
        if (!userRepository.existsById(id)) throw new ResourceNotFoundException("User not found");
        userRepository.deleteById(id);
    }

    public List<AddressResponse> getAddresses(UUID userId) {
        if (!userRepository.existsById(userId)) throw new ResourceNotFoundException("User not found");
        return addressRepository.findByUserId(userId).stream().map(this::toAddressResponse).toList();
    }

    @Transactional
    public AddressResponse addAddress(UUID userId, AddressRequest req) {
        User user = getUser(userId);
        Address address = Address.builder()
                .user(user)
                .street(req.street())
                .city(req.city())
                .country(req.country())
                .zipCode(req.zipCode())
                .isDefault(req.isDefault())
                .build();
        return toAddressResponse(addressRepository.save(address));
    }

    @Transactional
    public void deleteAddress(UUID addressId) {
        if (!addressRepository.existsById(addressId)) throw new ResourceNotFoundException("Address not found");
        addressRepository.deleteById(addressId);
    }

    private User getUser(UUID id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private UserResponse toResponse(User u) {
        return new UserResponse(u.getId(), u.getName(), u.getEmail(), u.getPhone(), u.getNif(), u.getRole().name(), u.getCreatedAt());
    }

    private AddressResponse toAddressResponse(Address a) {
        return new AddressResponse(a.getId(), a.getStreet(), a.getCity(), a.getCountry(), a.getZipCode(), a.isDefault());
    }
}
