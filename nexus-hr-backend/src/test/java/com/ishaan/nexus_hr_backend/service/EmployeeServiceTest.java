package com.ishaan.nexus_hr_backend.service;

import com.ishaan.nexus_hr_backend.dto.EmployeeDTO;
import com.ishaan.nexus_hr_backend.entity.Department;
import com.ishaan.nexus_hr_backend.entity.Employee;
import com.ishaan.nexus_hr_backend.entity.JobLocation;
import com.ishaan.nexus_hr_backend.mapper.EmployeeMapper;
import com.ishaan.nexus_hr_backend.repository.DepartmentRepository;
import com.ishaan.nexus_hr_backend.repository.EmployeeRepository;
import com.ishaan.nexus_hr_backend.repository.JobLocationRepository;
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
@DisplayName("EmployeeService Tests")
public class EmployeeServiceTest {

    @Mock private EmployeeRepository    employeeRepo;
    @Mock private DepartmentRepository  departmentRepo;
    @Mock private JobLocationRepository locationRepo;
    @Mock private EmployeeMapper        mapper;

    @InjectMocks
    private EmployeeService employeeService;

    // ── Test data ─────────────────────────────────────────────
    private Employee    testEmployee;
    private EmployeeDTO testEmployeeDTO;
    private Department  testDepartment;
    private JobLocation testLocation;

    @BeforeEach
    void setUp() {
        testDepartment = Department.builder()
                .id(1L).name("Engineering")
                .description("Builds software").build();

        testLocation = JobLocation.builder()
                .id(1L).name("Tech Hub - Bangalore")
                .city("Bangalore").country("India").type("OFFICE").build();

        testEmployee = Employee.builder()
                .id(1L).name("Riya Sharma")
                .email("riya.sharma@nexushr.com")
                .phone("+91-9876543210")
                .position("Senior Engineer")
                .department(testDepartment)
                .jobLocation(testLocation)
                .build();

        testEmployeeDTO = EmployeeDTO.builder()
                .id(1L).name("Riya Sharma")
                .email("riya.sharma@nexushr.com")
                .phone("+91-9876543210")
                .position("Senior Engineer")
                .departmentId(1L).departmentName("Engineering")
                .jobLocationId(1L).jobLocationName("Tech Hub - Bangalore")
                .build();
    }

    // ══════════════════════════════════════════════════════════
    // GET ALL TESTS
    // ══════════════════════════════════════════════════════════

    @Nested
    @DisplayName("getAll()")
    class GetAllTests {

        @Test
        @DisplayName("✅ Should return list of all employees")
        void getAll_returnsAllEmployees() {
            when(employeeRepo.findAll()).thenReturn(List.of(testEmployee));
            when(mapper.toDTO(testEmployee)).thenReturn(testEmployeeDTO);

            List<EmployeeDTO> result = employeeService.getAll();

            assertThat(result).hasSize(1);
            assertThat(result.get(0).getName()).isEqualTo("Riya Sharma");
            verify(employeeRepo).findAll();
        }

        @Test
        @DisplayName("✅ Should return empty list when no employees exist")
        void getAll_emptyList() {
            when(employeeRepo.findAll()).thenReturn(List.of());

            List<EmployeeDTO> result = employeeService.getAll();

            assertThat(result).isEmpty();
        }
    }

    // ══════════════════════════════════════════════════════════
    // GET BY ID TESTS
    // ══════════════════════════════════════════════════════════

    @Nested
    @DisplayName("getById()")
    class GetByIdTests {

        @Test
        @DisplayName("✅ Should return employee when found by id")
        void getById_found() {
            when(employeeRepo.findById(1L)).thenReturn(Optional.of(testEmployee));
            when(mapper.toDTO(testEmployee)).thenReturn(testEmployeeDTO);

            EmployeeDTO result = employeeService.getById(1L);

            assertThat(result.getName()).isEqualTo("Riya Sharma");
            assertThat(result.getPosition()).isEqualTo("Senior Engineer");
        }

        @Test
        @DisplayName("❌ Should throw NOT_FOUND when employee id doesn't exist")
        void getById_notFound_throwsException() {
            when(employeeRepo.findById(999L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> employeeService.getById(999L))
                    .isInstanceOf(ResponseStatusException.class)
                    .hasMessageContaining("Employee not found with id: 999");
        }
    }

    // ══════════════════════════════════════════════════════════
    // CREATE TESTS
    // ══════════════════════════════════════════════════════════

    @Nested
    @DisplayName("create()")
    class CreateTests {

        @Test
        @DisplayName("✅ Should create employee with department and location")
        void create_success_withDepartmentAndLocation() {
            when(mapper.toEntity(testEmployeeDTO)).thenReturn(testEmployee);
            when(departmentRepo.findById(1L)).thenReturn(Optional.of(testDepartment));
            when(locationRepo.findById(1L)).thenReturn(Optional.of(testLocation));
            when(employeeRepo.save(testEmployee)).thenReturn(testEmployee);
            when(mapper.toDTO(testEmployee)).thenReturn(testEmployeeDTO);

            EmployeeDTO result = employeeService.create(testEmployeeDTO);

            assertThat(result).isNotNull();
            assertThat(result.getName()).isEqualTo("Riya Sharma");
            assertThat(result.getDepartmentName()).isEqualTo("Engineering");
            verify(employeeRepo).save(testEmployee);
        }

        @Test
        @DisplayName("✅ Should create employee without department or location")
        void create_success_withoutAssociations() {
            EmployeeDTO dto = EmployeeDTO.builder()
                    .name("New Employee").email("new@nexushr.com")
                    .phone("+91-1234567890").position("Intern")
                    .build();

            Employee emp = Employee.builder()
                    .id(5L).name("New Employee").build();

            EmployeeDTO savedDto = EmployeeDTO.builder()
                    .id(5L).name("New Employee").build();

            when(mapper.toEntity(dto)).thenReturn(emp);
            when(employeeRepo.save(emp)).thenReturn(emp);
            when(mapper.toDTO(emp)).thenReturn(savedDto);

            EmployeeDTO result = employeeService.create(dto);

            assertThat(result.getId()).isEqualTo(5L);
            assertThat(result.getName()).isEqualTo("New Employee");
        }
    }

    // ══════════════════════════════════════════════════════════
    // UPDATE TESTS
    // ══════════════════════════════════════════════════════════

    @Nested
    @DisplayName("update()")
    class UpdateTests {

        @Test
        @DisplayName("✅ Should update employee successfully")
        void update_success() {
            EmployeeDTO updateDto = EmployeeDTO.builder()
                    .id(1L).name("Riya Sharma Updated")
                    .email("riya.updated@nexushr.com")
                    .phone("+91-9876543210")
                    .position("Lead Engineer")
                    .departmentId(1L).jobLocationId(1L)
                    .build();

            EmployeeDTO updatedResult = EmployeeDTO.builder()
                    .id(1L).name("Riya Sharma Updated")
                    .position("Lead Engineer").build();

            when(employeeRepo.findById(1L)).thenReturn(Optional.of(testEmployee));
            when(departmentRepo.findById(1L)).thenReturn(Optional.of(testDepartment));
            when(locationRepo.findById(1L)).thenReturn(Optional.of(testLocation));
            when(employeeRepo.save(testEmployee)).thenReturn(testEmployee);
            when(mapper.toDTO(testEmployee)).thenReturn(updatedResult);

            EmployeeDTO result = employeeService.update(1L, updateDto);

            assertThat(result.getName()).isEqualTo("Riya Sharma Updated");
            assertThat(result.getPosition()).isEqualTo("Lead Engineer");
            verify(mapper).updateEntity(testEmployee, updateDto);
        }

        @Test
        @DisplayName("❌ Should throw NOT_FOUND when updating non-existent employee")
        void update_notFound_throwsException() {
            when(employeeRepo.findById(999L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> employeeService.update(999L, testEmployeeDTO))
                    .isInstanceOf(ResponseStatusException.class)
                    .hasMessageContaining("Employee not found with id: 999");

            verify(employeeRepo, never()).save(any());
        }
    }

    // ══════════════════════════════════════════════════════════
    // DELETE TESTS
    // ══════════════════════════════════════════════════════════

    @Nested
    @DisplayName("delete()")
    class DeleteTests {

        @Test
        @DisplayName("✅ Should delete employee successfully")
        void delete_success() {
            when(employeeRepo.findById(1L)).thenReturn(Optional.of(testEmployee));

            assertThatCode(() -> employeeService.delete(1L))
                    .doesNotThrowAnyException();

            verify(employeeRepo).deleteById(1L);
        }

        @Test
        @DisplayName("❌ Should throw NOT_FOUND when deleting non-existent employee")
        void delete_notFound_throwsException() {
            when(employeeRepo.findById(999L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> employeeService.delete(999L))
                    .isInstanceOf(ResponseStatusException.class)
                    .hasMessageContaining("Employee not found with id: 999");

            verify(employeeRepo, never()).deleteById(any());
        }
    }
}