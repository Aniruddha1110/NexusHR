package com.ishaan.nexus_hr_backend.dto;

import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeDTO {
    private Long   id;
    private String name;
    private String email;
    private String phone;
    private String position;
    private Long   departmentId;
    private String departmentName;
    private Long   jobLocationId;
    private String jobLocationName;
}