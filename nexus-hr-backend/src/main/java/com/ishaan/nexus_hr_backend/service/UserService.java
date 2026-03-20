package com.ishaan.nexus_hr_backend.service;

import com.ishaan.nexus_hr_backend.dto.ProfileUpdateDTO;
import com.ishaan.nexus_hr_backend.dto.UserDTO;
import com.ishaan.nexus_hr_backend.entity.User;
import com.ishaan.nexus_hr_backend.mapper.UserMapper;
import com.ishaan.nexus_hr_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository  userRepo;
    private final UserMapper      mapper;
    private final PasswordEncoder encoder;

    public UserDTO getProfileByEmail(String email) {
        log.debug("Fetching user profile for: {}", email);
        return mapper.toDTO(findOrThrow(email));
    }

    public UserDTO updateProfile(String email, ProfileUpdateDTO dto) {
        log.info("User profile update requested for: {}", email);
        User user = findOrThrow(email);

        if (!encoder.matches(dto.getCurrentPassword(), user.getPassword())) {
            log.warn("User profile update failed — incorrect current password for: {}", email);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                    "Current password is incorrect");
        }

        if (dto.getName() != null && !dto.getName().isBlank()) {
            log.debug("Updating user name: {} → {}", user.getName(), dto.getName());
            user.setName(dto.getName());
        }

        if (dto.getEmail() != null && !dto.getEmail().isBlank()
                && !dto.getEmail().equalsIgnoreCase(user.getEmail())) {
            if (userRepo.existsByEmail(dto.getEmail())) {
                log.warn("User email update failed — email already in use: {}", dto.getEmail());
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Email already in use: " + dto.getEmail());
            }
            log.debug("Updating user email: {} → {}", user.getEmail(), dto.getEmail());
            user.setEmail(dto.getEmail());
        }

        if (dto.getNewPassword() != null && !dto.getNewPassword().isBlank()) {
            log.info("User password updated for: {}", email);
            user.setPassword(encoder.encode(dto.getNewPassword()));
        }

        UserDTO saved = mapper.toDTO(userRepo.save(user));
        log.info("User profile updated successfully for: {}", saved.getEmail());
        return saved;
    }

    public List<UserDTO> getAllUsers() {
        log.debug("Admin fetching all users");
        List<UserDTO> list = userRepo.findAll().stream()
                .map(mapper::toDTO).collect(Collectors.toList());
        log.info("Admin fetched {} users", list.size());
        return list;
    }

    public void deleteUser(Long id) {
        log.info("Admin deleting user id={}", id);
        if (!userRepo.existsById(id)) {
            log.error("Delete failed — user not found with id: {}", id);
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "User not found with id: " + id);
        }
        userRepo.deleteById(id);
        log.info("User deleted by admin, id={}", id);
    }

    public void resetPassword(Long id, String newPassword) {
        log.info("Admin resetting password for user id={}", id);
        User user = userRepo.findById(id).orElseThrow(() -> {
            log.error("Reset password failed — user not found with id: {}", id);
            return new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "User not found with id: " + id);
        });
        user.setPassword(encoder.encode(newPassword));
        userRepo.save(user);
        log.info("Password reset successfully for user: {} (id={})", user.getEmail(), id);
    }

    private User findOrThrow(String email) {
        return userRepo.findByEmail(email).orElseThrow(() -> {
            log.error("User not found for email: {}", email);
            return new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "User not found: " + email);
        });
    }
}