package com.ishaan.nexus_hr_backend.service;

import com.ishaan.nexus_hr_backend.dto.JobLocationDTO;
import com.ishaan.nexus_hr_backend.entity.JobLocation;
import com.ishaan.nexus_hr_backend.mapper.JobLocationMapper;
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
@DisplayName("JobLocationService Tests")
public class JobLocationServiceTest {

    @Mock private JobLocationRepository locationRepo;
    @Mock private JobLocationMapper     mapper;

    @InjectMocks
    private JobLocationService jobLocationService;

    private JobLocation    testLocation;
    private JobLocationDTO testLocationDTO;

    @BeforeEach
    void setUp() {
        testLocation = JobLocation.builder()
                .id(1L).name("Tech Hub - Bangalore")
                .city("Bangalore").country("India").type("OFFICE")
                .build();

        testLocationDTO = JobLocationDTO.builder()
                .id(1L).name("Tech Hub - Bangalore")
                .city("Bangalore").country("India").type("OFFICE")
                .build();
    }

    @Test
    @DisplayName("✅ getAll() — returns all job locations")
    void getAll_returnsAll() {
        when(locationRepo.findAll()).thenReturn(List.of(testLocation));
        when(mapper.toDTO(testLocation)).thenReturn(testLocationDTO);

        List<JobLocationDTO> result = jobLocationService.getAll();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getCity()).isEqualTo("Bangalore");
        assertThat(result.get(0).getType()).isEqualTo("OFFICE");
    }

    @Test
    @DisplayName("✅ getById() — returns location when found")
    void getById_found() {
        when(locationRepo.findById(1L)).thenReturn(Optional.of(testLocation));
        when(mapper.toDTO(testLocation)).thenReturn(testLocationDTO);

        JobLocationDTO result = jobLocationService.getById(1L);

        assertThat(result.getName()).isEqualTo("Tech Hub - Bangalore");
    }

    @Test
    @DisplayName("❌ getById() — throws NOT_FOUND for missing location")
    void getById_notFound() {
        when(locationRepo.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> jobLocationService.getById(99L))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Job location not found with id: 99");
    }

    @Test
    @DisplayName("✅ create() — creates OFFICE location")
    void create_officeLocation() {
        when(mapper.toEntity(testLocationDTO)).thenReturn(testLocation);
        when(locationRepo.save(testLocation)).thenReturn(testLocation);
        when(mapper.toDTO(testLocation)).thenReturn(testLocationDTO);

        JobLocationDTO result = jobLocationService.create(testLocationDTO);

        assertThat(result.getType()).isEqualTo("OFFICE");
        verify(locationRepo).save(testLocation);
    }

    @Test
    @DisplayName("✅ create() — creates REMOTE location")
    void create_remoteLocation() {
        JobLocation remote = JobLocation.builder()
                .id(2L).name("Remote India")
                .city("Remote").country("India").type("REMOTE").build();
        JobLocationDTO remoteDTO = JobLocationDTO.builder()
                .id(2L).name("Remote India")
                .city("Remote").country("India").type("REMOTE").build();

        when(mapper.toEntity(remoteDTO)).thenReturn(remote);
        when(locationRepo.save(remote)).thenReturn(remote);
        when(mapper.toDTO(remote)).thenReturn(remoteDTO);

        JobLocationDTO result = jobLocationService.create(remoteDTO);

        assertThat(result.getType()).isEqualTo("REMOTE");
    }

    @Test
    @DisplayName("✅ update() — updates location successfully")
    void update_success() {
        JobLocationDTO updateDTO = JobLocationDTO.builder()
                .id(1L).name("Bangalore HQ")
                .city("Bangalore").country("India").type("HYBRID").build();

        when(locationRepo.findById(1L)).thenReturn(Optional.of(testLocation));
        when(locationRepo.save(testLocation)).thenReturn(testLocation);
        when(mapper.toDTO(testLocation)).thenReturn(updateDTO);

        JobLocationDTO result = jobLocationService.update(1L, updateDTO);

        assertThat(result.getType()).isEqualTo("HYBRID");
        verify(mapper).updateEntity(testLocation, updateDTO);
    }

    @Test
    @DisplayName("✅ delete() — deletes location successfully")
    void delete_success() {
        when(locationRepo.findById(1L)).thenReturn(Optional.of(testLocation));

        assertThatCode(() -> jobLocationService.delete(1L))
                .doesNotThrowAnyException();

        verify(locationRepo).deleteById(1L);
    }

    @Test
    @DisplayName("❌ delete() — throws NOT_FOUND for missing location")
    void delete_notFound() {
        when(locationRepo.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> jobLocationService.delete(99L))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Job location not found with id: 99");

        verify(locationRepo, never()).deleteById(any());
    }
}
