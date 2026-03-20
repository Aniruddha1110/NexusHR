package com.ishaan.nexus_hr_backend.mapper;

import com.ishaan.nexus_hr_backend.dto.DepartmentDTO;
import com.ishaan.nexus_hr_backend.entity.Department;
import org.springframework.stereotype.Component;

@Component
public class DepartmentMapper {

    public DepartmentDTO toDTO(Department department) {
        if (department == null) return null;
        return DepartmentDTO.builder()
                .id(department.getId())
                .name(department.getName())
                .description(department.getDescription())
                .build();
    }

    public Department toEntity(DepartmentDTO dto) {
        if (dto == null) return null;
        Department department = new Department();
        department.setName(dto.getName());
        department.setDescription(dto.getDescription());
        return department;
    }

    public void updateEntity(Department existing, DepartmentDTO dto) {
        existing.setName(dto.getName());
        existing.setDescription(dto.getDescription());
    }
}