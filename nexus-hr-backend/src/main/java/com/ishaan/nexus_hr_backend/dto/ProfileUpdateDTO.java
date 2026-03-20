package com.ishaan.nexus_hr_backend.dto;

import lombok.Data;

@Data
public class ProfileUpdateDTO {
    private String name;
    private String email;
    private String currentPassword;   // required to confirm identity before changing
    private String newPassword;       // optional — only updated if provided
}