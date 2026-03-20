package com.ishaan.nexus_hr_backend.service;

import com.ishaan.nexus_hr_backend.dto.AdminDTO;
import com.ishaan.nexus_hr_backend.dto.ProfileUpdateDTO;
import com.ishaan.nexus_hr_backend.entity.Admin;
import com.ishaan.nexus_hr_backend.mapper.AdminMapper;
import com.ishaan.nexus_hr_backend.repository.AdminRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminService {

    private final AdminRepository adminRepo;
    private final AdminMapper     mapper;
    private final PasswordEncoder encoder;

    public AdminDTO getProfileByEmail(String email) {
        log.debug("Fetching admin profile for: {}", email);
        return mapper.toDTO(findOrThrow(email));
    }

    public AdminDTO updateProfile(String email, ProfileUpdateDTO dto) {
        log.info("Admin profile update requested for: {}", email);
        Admin admin = findOrThrow(email);

        if (!encoder.matches(dto.getCurrentPassword(), admin.getPassword())) {
            log.warn("Admin profile update failed — incorrect current password for: {}", email);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                    "Current password is incorrect");
        }

        if (dto.getName() != null && !dto.getName().isBlank()) {
            log.debug("Updating admin name: {} → {}", admin.getName(), dto.getName());
            admin.setName(dto.getName());
        }

        if (dto.getEmail() != null && !dto.getEmail().isBlank()
                && !dto.getEmail().equalsIgnoreCase(admin.getEmail())) {
            if (adminRepo.findByEmail(dto.getEmail()).isPresent()) {
                log.warn("Admin email update failed — email already in use: {}", dto.getEmail());
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Email already in use: " + dto.getEmail());
            }
            log.debug("Updating admin email: {} → {}", admin.getEmail(), dto.getEmail());
            admin.setEmail(dto.getEmail());
        }

        if (dto.getNewPassword() != null && !dto.getNewPassword().isBlank()) {
            log.info("Admin password updated for: {}", email);
            admin.setPassword(encoder.encode(dto.getNewPassword()));
        }

        AdminDTO saved = mapper.toDTO(adminRepo.save(admin));
        log.info("Admin profile updated successfully for: {}", saved.getEmail());
        return saved;
    }

    public AdminDTO updateImage(String email, String imageBase64) {
        log.info("Admin profile image updated for: {}", email);
        Admin admin = findOrThrow(email);
        admin.setImageBase64(imageBase64);
        return mapper.toDTO(adminRepo.save(admin));
    }

    private Admin findOrThrow(String email) {
        return adminRepo.findByEmail(email).orElseThrow(() -> {
            log.error("Admin not found for email: {}", email);
            return new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Admin not found: " + email);
        });
    }
}