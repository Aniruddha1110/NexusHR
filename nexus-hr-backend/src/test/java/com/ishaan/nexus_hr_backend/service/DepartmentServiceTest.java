package com.ishaan.nexus_hr_backend.service;

import com.ishaan.nexus_hr_backend.dto.DepartmentDTO;
import com.ishaan.nexus_hr_backend.entity.Department;
import com.ishaan.nexus_hr_backend.mapper.DepartmentMapper;
import com.ishaan.nexus_hr_backend.repository.DepartmentRepository;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("DepartmentService Tests")
public class DepartmentServiceTest {

    @Mock private DepartmentRepository departmentRepo;
    @Mock private DepartmentMapper     mapper;

    @InjectMocks
    private DepartmentService departmentService;

    private Department    testDept;
    private DepartmentDTO testDeptDTO;

    @BeforeEach
    void setUp() {
        testDept = Department.builder()
                .id(1L).name("Engineering")
                .description("Builds and maintains all software products")
                .build();

        testDeptDTO = DepartmentDTO.builder()
                .id(1L).name("Engineering")
                .description("Builds and maintains all software products")
                .build();
    }

    @Test
    @DisplayName("✅ getAll() — returns all departments")
    void getAll_returnsAll() {
        when(departmentRepo.findAll()).thenReturn(List.of(testDept));
        when(mapper.toDTO(testDept)).thenReturn(testDeptDTO);

        List<DepartmentDTO> result = departmentService.getAll();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getName()).isEqualTo("Engineering");
    }

    @Test
    @DisplayName("✅ getById() — returns department when found")
    void getById_found() {
        when(departmentRepo.findById(1L)).thenReturn(Optional.of(testDept));
        when(mapper.toDTO(testDept)).thenReturn(testDeptDTO);

        DepartmentDTO result = departmentService.getById(1L);

        assertThat(result.getName()).isEqualTo("Engineering");
        assertThat(result.getDescription()).contains("software");
    }

    @Test
    @DisplayName("❌ getById() — throws NOT_FOUND for missing department")
    void getById_notFound() {
        when(departmentRepo.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> departmentService.getById(99L))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Department not found with id: 99");
    }

    @Test
    @DisplayName("✅ create() — creates and returns department")
    void create_success() {
        when(mapper.toEntity(testDeptDTO)).thenReturn(testDept);
        when(departmentRepo.save(testDept)).thenReturn(testDept);
        when(mapper.toDTO(testDept)).thenReturn(testDeptDTO);

        DepartmentDTO result = departmentService.create(testDeptDTO);

        assertThat(result.getName()).isEqualTo("Engineering");
        verify(departmentRepo).save(testDept);
    }

    @Test
    @DisplayName("✅ update() — updates department successfully")
    void update_success() {
        DepartmentDTO updateDTO = DepartmentDTO.builder()
                .id(1L).name("Engineering Updated")
                .description("New description").build();

        when(departmentRepo.findById(1L)).thenReturn(Optional.of(testDept));
        when(departmentRepo.save(testDept)).thenReturn(testDept);
        when(mapper.toDTO(testDept)).thenReturn(updateDTO);

        DepartmentDTO result = departmentService.update(1L, updateDTO);

        assertThat(result.getName()).isEqualTo("Engineering Updated");
        verify(mapper).updateEntity(testDept, updateDTO);
    }

    @Test
    @DisplayName("✅ delete() — deletes department successfully")
    void delete_success() {
        when(departmentRepo.findById(1L)).thenReturn(Optional.of(testDept));

        assertThatCode(() -> departmentService.delete(1L))
                .doesNotThrowAnyException();

        verify(departmentRepo).deleteById(1L);
    }

    @Test
    @DisplayName("❌ delete() — throws NOT_FOUND for missing department")
    void delete_notFound() {
        when(departmentRepo.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> departmentService.delete(99L))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Department not found with id: 99");

        verify(departmentRepo, never()).deleteById(any());
    }
}