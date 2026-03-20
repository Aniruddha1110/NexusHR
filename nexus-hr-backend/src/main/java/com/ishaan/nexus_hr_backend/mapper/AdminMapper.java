package com.ishaan.nexus_hr_backend.mapper;

import com.ishaan.nexus_hr_backend.dto.AdminDTO;
import com.ishaan.nexus_hr_backend.entity.Admin;
import org.springframework.stereotype.Component;

@Component
public class AdminMapper {

    public AdminDTO toDTO(Admin admin) {
        if (admin == null) return null;
        return AdminDTO.builder()
                .id(admin.getId())
                .name(admin.getName())
                .email(admin.getEmail())
                .role(admin.getRole())
                .imageBase64(admin.getImageBase64())
                .build();
    }
}