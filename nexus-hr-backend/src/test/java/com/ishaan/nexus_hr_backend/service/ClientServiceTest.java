package com.ishaan.nexus_hr_backend.service;

import com.ishaan.nexus_hr_backend.dto.ClientDTO;
import com.ishaan.nexus_hr_backend.entity.Client;
import com.ishaan.nexus_hr_backend.mapper.ClientMapper;
import com.ishaan.nexus_hr_backend.repository.ClientRepository;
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
@DisplayName("ClientService Tests")
public class ClientServiceTest {

    @Mock private ClientRepository clientRepo;
    @Mock private ClientMapper     mapper;

    @InjectMocks
    private ClientService clientService;

    private Client    testClient;
    private ClientDTO testClientDTO;

    @BeforeEach
    void setUp() {
        testClient = Client.builder()
                .id(1L).name("Sanjay Kapoor")
                .company("Infosys Ltd")
                .email("sanjay.kapoor@infosys.com")
                .phone("+91-8001234567")
                .build();

        testClientDTO = ClientDTO.builder()
                .id(1L).name("Sanjay Kapoor")
                .company("Infosys Ltd")
                .email("sanjay.kapoor@infosys.com")
                .phone("+91-8001234567")
                .build();
    }

    @Test
    @DisplayName("✅ getAll() — returns all clients")
    void getAll_returnsAll() {
        when(clientRepo.findAll()).thenReturn(List.of(testClient));
        when(mapper.toDTO(testClient)).thenReturn(testClientDTO);

        List<ClientDTO> result = clientService.getAll();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getCompany()).isEqualTo("Infosys Ltd");
    }

    @Test
    @DisplayName("✅ getById() — returns client when found")
    void getById_found() {
        when(clientRepo.findById(1L)).thenReturn(Optional.of(testClient));
        when(mapper.toDTO(testClient)).thenReturn(testClientDTO);

        ClientDTO result = clientService.getById(1L);

        assertThat(result.getName()).isEqualTo("Sanjay Kapoor");
    }

    @Test
    @DisplayName("❌ getById() — throws NOT_FOUND for missing id")
    void getById_notFound() {
        when(clientRepo.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> clientService.getById(999L))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Client not found with id: 999");
    }

    @Test
    @DisplayName("✅ create() — creates and returns new client")
    void create_success() {
        when(mapper.toEntity(testClientDTO)).thenReturn(testClient);
        when(clientRepo.save(testClient)).thenReturn(testClient);
        when(mapper.toDTO(testClient)).thenReturn(testClientDTO);

        ClientDTO result = clientService.create(testClientDTO);

        assertThat(result.getName()).isEqualTo("Sanjay Kapoor");
        verify(clientRepo).save(testClient);
    }

    @Test
    @DisplayName("✅ update() — updates existing client")
    void update_success() {
        when(clientRepo.findById(1L)).thenReturn(Optional.of(testClient));
        when(clientRepo.save(testClient)).thenReturn(testClient);
        when(mapper.toDTO(testClient)).thenReturn(testClientDTO);

        ClientDTO result = clientService.update(1L, testClientDTO);

        assertThat(result).isNotNull();
        verify(mapper).updateEntity(testClient, testClientDTO);
    }

    @Test
    @DisplayName("✅ delete() — deletes client successfully")
    void delete_success() {
        when(clientRepo.findById(1L)).thenReturn(Optional.of(testClient));

        assertThatCode(() -> clientService.delete(1L))
                .doesNotThrowAnyException();

        verify(clientRepo).deleteById(1L);
    }

    @Test
    @DisplayName("❌ delete() — throws NOT_FOUND for missing id")
    void delete_notFound() {
        when(clientRepo.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> clientService.delete(999L))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Client not found with id: 999");

        verify(clientRepo, never()).deleteById(any());
    }
}