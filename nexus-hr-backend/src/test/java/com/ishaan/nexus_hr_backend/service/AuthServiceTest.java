package com.ishaan.nexus_hr_backend.service;

import com.ishaan.nexus_hr_backend.config.JwtUtil;
import com.ishaan.nexus_hr_backend.dto.AuthDTO.*;
import com.ishaan.nexus_hr_backend.entity.Admin;
import com.ishaan.nexus_hr_backend.entity.User;
import com.ishaan.nexus_hr_backend.repository.AdminRepository;
import com.ishaan.nexus_hr_backend.repository.UserRepository;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("AuthService Tests")
public class AuthServiceTest {

    @Mock private UserRepository  userRepo;
    @Mock private AdminRepository adminRepo;
    @Mock private PasswordEncoder encoder;
    @Mock private JwtUtil         jwtUtil;

    @InjectMocks
    private AuthService authService;

    // ── Test data ─────────────────────────────────────────────
    private User  testUser;
    private Admin testAdmin;

    @BeforeEach
    void setUp() {
        testUser = User.builder()
                .id(1L)
                .name("Alice Johnson")
                .email("alice@nexushr.co.in")
                .password("$2a$hashed_password")
                .role("USER")
                .build();

        testAdmin = Admin.builder()
                .id(1L)
                .name("Aniruddha Dutta")
                .email("aniruddha@nexushr.admin.co.in")
                .password("$2a$hashed_admin_password")
                .role("ADMIN")
                .build();
    }

    // ══════════════════════════════════════════════════════════
    // REGISTER TESTS
    // ══════════════════════════════════════════════════════════

    @Nested
    @DisplayName("register()")
    class RegisterTests {

        @Test
        @DisplayName("✅ Should register a new user and return auth response with token")
        void register_success() {
            // Arrange
            RegisterRequest req = new RegisterRequest();
            req.setName("New User");
            req.setEmail("newuser@nexushr.co.in");
            req.setPassword("password123");

            when(userRepo.existsByEmail(req.getEmail())).thenReturn(false);
            when(encoder.encode(req.getPassword())).thenReturn("$2a$encoded");
            when(userRepo.save(any(User.class))).thenReturn(testUser);
            when(jwtUtil.generateToken(anyString(), anyString())).thenReturn("mock.jwt.token");

            // Act
            AuthResponse response = authService.register(req);

            // Assert
            assertThat(response).isNotNull();
            assertThat(response.getToken()).isEqualTo("mock.jwt.token");
            verify(userRepo).existsByEmail(req.getEmail());
            verify(userRepo).save(any(User.class));
            verify(encoder).encode(req.getPassword());
        }

        @Test
        @DisplayName("❌ Should throw CONFLICT when email already exists")
        void register_emailAlreadyExists_throwsConflict() {
            // Arrange
            RegisterRequest req = new RegisterRequest();
            req.setName("Alice Johnson");
            req.setEmail("alice@nexushr.co.in");
            req.setPassword("user123");

            when(userRepo.existsByEmail(req.getEmail())).thenReturn(true);

            // Act & Assert
            assertThatThrownBy(() -> authService.register(req))
                    .isInstanceOf(ResponseStatusException.class)
                    .hasMessageContaining("Email already registered");

            verify(userRepo, never()).save(any());
        }
    }

    // ══════════════════════════════════════════════════════════
    // LOGIN TESTS
    // ══════════════════════════════════════════════════════════

    @Nested
    @DisplayName("login()")
    class LoginTests {

        @Test
        @DisplayName("✅ Should login successfully with correct credentials")
        void login_success() {
            // Arrange
            LoginRequest req = new LoginRequest();
            req.setEmail("alice@nexushr.co.in");
            req.setPassword("user123");

            when(userRepo.findByEmail(req.getEmail())).thenReturn(Optional.of(testUser));
            when(encoder.matches(req.getPassword(), testUser.getPassword())).thenReturn(true);
            when(jwtUtil.generateToken(testUser.getEmail(), testUser.getRole()))
                    .thenReturn("mock.jwt.token");

            // Act
            AuthResponse response = authService.login(req);

            // Assert
            assertThat(response).isNotNull();
            assertThat(response.getToken()).isEqualTo("mock.jwt.token");
            assertThat(response.getRole()).isEqualTo("USER");
            assertThat(response.getName()).isEqualTo("Alice Johnson");
            assertThat(response.getEmail()).isEqualTo("alice@nexushr.co.in");
        }

        @Test
        @DisplayName("❌ Should throw UNAUTHORIZED when password is wrong")
        void login_wrongPassword_throwsUnauthorized() {
            // Arrange
            LoginRequest req = new LoginRequest();
            req.setEmail("alice@nexushr.co.in");
            req.setPassword("wrongpassword");

            when(userRepo.findByEmail(req.getEmail())).thenReturn(Optional.of(testUser));
            when(encoder.matches(req.getPassword(), testUser.getPassword())).thenReturn(false);

            // Act & Assert
            assertThatThrownBy(() -> authService.login(req))
                    .isInstanceOf(ResponseStatusException.class)
                    .hasMessageContaining("Invalid email or password");
        }

        @Test
        @DisplayName("❌ Should throw UNAUTHORIZED when email not found")
        void login_emailNotFound_throwsUnauthorized() {
            // Arrange
            LoginRequest req = new LoginRequest();
            req.setEmail("notexist@nexushr.co.in");
            req.setPassword("anypassword");

            when(userRepo.findByEmail(req.getEmail())).thenReturn(Optional.empty());

            // Act & Assert
            assertThatThrownBy(() -> authService.login(req))
                    .isInstanceOf(ResponseStatusException.class)
                    .hasMessageContaining("Invalid email or password");
        }
    }

    // ══════════════════════════════════════════════════════════
    // ADMIN LOGIN TESTS
    // ══════════════════════════════════════════════════════════

    @Nested
    @DisplayName("adminLogin()")
    class AdminLoginTests {

        @Test
        @DisplayName("✅ Should login admin successfully with correct credentials")
        void adminLogin_success() {
            // Arrange
            LoginRequest req = new LoginRequest();
            req.setEmail("aniruddha@nexushr.admin.co.in");
            req.setPassword("admin123");

            when(adminRepo.findByEmail(req.getEmail())).thenReturn(Optional.of(testAdmin));
            when(encoder.matches(req.getPassword(), testAdmin.getPassword())).thenReturn(true);
            when(jwtUtil.generateToken(testAdmin.getEmail(), testAdmin.getRole()))
                    .thenReturn("mock.admin.token");

            // Act
            AuthResponse response = authService.adminLogin(req);

            // Assert
            assertThat(response).isNotNull();
            assertThat(response.getToken()).isEqualTo("mock.admin.token");
            assertThat(response.getRole()).isEqualTo("ADMIN");
            assertThat(response.getName()).isEqualTo("Aniruddha Dutta");
        }

        @Test
        @DisplayName("❌ Should throw UNAUTHORIZED when admin credentials are wrong")
        void adminLogin_wrongCredentials_throwsUnauthorized() {
            // Arrange
            LoginRequest req = new LoginRequest();
            req.setEmail("aniruddha@nexushr.admin.co.in");
            req.setPassword("wrongpassword");

            when(adminRepo.findByEmail(req.getEmail())).thenReturn(Optional.of(testAdmin));
            when(encoder.matches(req.getPassword(), testAdmin.getPassword())).thenReturn(false);

            // Act & Assert
            assertThatThrownBy(() -> authService.adminLogin(req))
                    .isInstanceOf(ResponseStatusException.class)
                    .hasMessageContaining("Invalid admin credentials");
        }

        @Test
        @DisplayName("❌ Should throw UNAUTHORIZED when admin email not found")
        void adminLogin_emailNotFound_throwsUnauthorized() {
            // Arrange
            LoginRequest req = new LoginRequest();
            req.setEmail("fake@nexushr.admin.co.in");
            req.setPassword("admin123");

            when(adminRepo.findByEmail(req.getEmail())).thenReturn(Optional.empty());

            // Act & Assert
            assertThatThrownBy(() -> authService.adminLogin(req))
                    .isInstanceOf(ResponseStatusException.class)
                    .hasMessageContaining("Invalid admin credentials");
        }
    }
}