package com.ishaan.nexus_hr_backend.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminDTO {
    private Long   id;
    private String name;
    private String email;
    private String role;
    private String imageBase64;
}