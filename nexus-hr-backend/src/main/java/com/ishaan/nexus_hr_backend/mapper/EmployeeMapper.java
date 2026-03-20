package com.ishaan.nexus_hr_backend.mapper;

import com.ishaan.nexus_hr_backend.dto.EmployeeDTO;
import com.ishaan.nexus_hr_backend.entity.Department;
import com.ishaan.nexus_hr_backend.entity.Employee;
import com.ishaan.nexus_hr_backend.entity.JobLocation;
import org.springframework.stereotype.Component;

@Component
public class EmployeeMapper {

    /** Entity → DTO (for GET responses) */
    public EmployeeDTO toDTO(Employee employee) {
        if (employee == null) return null;

        return EmployeeDTO.builder()
                .id(employee.getId())
                .name(employee.getName())
                .email(employee.getEmail())
                .phone(employee.getPhone())
                .position(employee.getPosition())
                .departmentId(employee.getDepartment() != null
                        ? employee.getDepartment().getId() : null)
                .departmentName(employee.getDepartment() != null
                        ? employee.getDepartment().getName() : null)
                .jobLocationId(employee.getJobLocation() != null
                        ? employee.getJobLocation().getId() : null)
                .jobLocationName(employee.getJobLocation() != null
                        ? employee.getJobLocation().getName() : null)
                .build();
    }

    /** DTO → Entity (for POST / PUT requests) */
    public Employee toEntity(EmployeeDTO dto) {
        if (dto == null) return null;

        Employee employee = new Employee();
        employee.setName(dto.getName());
        employee.setEmail(dto.getEmail());
        employee.setPhone(dto.getPhone());
        employee.setPosition(dto.getPosition());

        // Department and JobLocation are set in the service layer
        // after fetching from their respective repositories
        return employee;
    }

    /** Update an existing entity from DTO fields */
    public void updateEntity(Employee existing, EmployeeDTO dto) {
        existing.setName(dto.getName());
        existing.setEmail(dto.getEmail());
        existing.setPhone(dto.getPhone());
        existing.setPosition(dto.getPosition());

        // Associations updated in the service after repo lookups
        if (dto.getDepartmentId() == null) existing.setDepartment(null);
        if (dto.getJobLocationId() == null) existing.setJobLocation(null);
    }

    /** Convenience: set associations on a partially-built entity */
    public void applyAssociations(Employee employee,
                                  Department department,
                                  JobLocation jobLocation) {
        employee.setDepartment(department);
        employee.setJobLocation(jobLocation);
    }
}