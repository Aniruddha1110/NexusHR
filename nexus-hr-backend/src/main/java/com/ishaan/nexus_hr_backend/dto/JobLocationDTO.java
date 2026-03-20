package com.ishaan.nexus_hr_backend.dto;

import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobLocationDTO {
    private Long   id;
    private String name;
    private String city;
    private String country;
    private String type;   // OFFICE | REMOTE | HYBRID
}