package com.ishaan.nexus_hr_backend.dto;

import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ClientDTO {
    private Long   id;
    private String name;
    private String company;
    private String email;
    private String phone;
}