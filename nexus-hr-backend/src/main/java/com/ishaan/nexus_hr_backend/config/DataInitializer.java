package com.ishaan.nexus_hr_backend.config;

import com.ishaan.nexus_hr_backend.entity.*;
import com.ishaan.nexus_hr_backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository        userRepo;
    private final AdminRepository       adminRepo;
    private final DepartmentRepository  departmentRepo;
    private final JobLocationRepository locationRepo;
    private final EmployeeRepository    employeeRepo;
    private final ClientRepository      clientRepo;
    private final PasswordEncoder       encoder;

    @Override
    public void run(String... args) {

        // ── Users ─────────────────────────────────────────────
        if (userRepo.count() == 0) {
            userRepo.saveAll(List.of(
                    User.builder().name("Alice Johnson").email("alice@nexushr.co.in")
                            .password(encoder.encode("user123")).role("USER").build(),
                    User.builder().name("Bob Smith").email("bob@nexushr.co.in")
                            .password(encoder.encode("user123")).role("USER").build(),
                    User.builder().name("Clara Diaz").email("clara@nexushr.co.in")
                            .password(encoder.encode("user123")).role("USER").build()
            ));
        }

        // ── Admins ────────────────────────────────────────────
        if (adminRepo.count() == 0) {
            adminRepo.saveAll(List.of(
                    Admin.builder().name("Aniruddha Dutta").email("aniruddha@nexushr.admin.co.in")
                            .password(encoder.encode("admin123")).role("ADMIN").build(),
                    Admin.builder().name("Anuskaa Parida").email("anuskaa@nexushr.admin.co.in")
                            .password(encoder.encode("admin123")).role("ADMIN").build(),
                    Admin.builder().name("Abhishek Payra").email("abhishek@nexushr.admin.co.in")
                            .password(encoder.encode("admin123")).role("ADMIN").build()
            ));
        }

        // ── Departments ───────────────────────────────────────
        if (departmentRepo.count() == 0) {
            departmentRepo.saveAll(List.of(
                    Department.builder().name("Engineering")
                            .description("Builds and maintains all software products").build(),
                    Department.builder().name("Human Resources")
                            .description("Manages recruitment, payroll, and employee welfare").build(),
                    Department.builder().name("Sales")
                            .description("Drives revenue through client acquisition and retention").build(),
                    Department.builder().name("Marketing")
                            .description("Brand management, campaigns, and digital presence").build(),
                    Department.builder().name("Finance")
                            .description("Budgeting, accounting, and financial reporting").build(),
                    Department.builder().name("Product")
                            .description("Product strategy, roadmap, and user research").build()
            ));
        }

        // ── Job Locations ─────────────────────────────────────
        if (locationRepo.count() == 0) {
            locationRepo.saveAll(List.of(
                    JobLocation.builder().name("HQ - Mumbai").city("Mumbai").country("India").type("OFFICE").build(),
                    JobLocation.builder().name("Tech Hub - Bangalore").city("Bangalore").country("India").type("OFFICE").build(),
                    JobLocation.builder().name("Remote India").city("Remote").country("India").type("REMOTE").build(),
                    JobLocation.builder().name("London Office").city("London").country("UK").type("OFFICE").build(),
                    JobLocation.builder().name("NYC Branch").city("New York").country("USA").type("HYBRID").build(),
                    JobLocation.builder().name("Singapore Hub").city("Singapore").country("Singapore").type("OFFICE").build(),
                    JobLocation.builder().name("Remote Global").city("Remote").country("Worldwide").type("REMOTE").build(),
                    JobLocation.builder().name("Berlin Office").city("Berlin").country("Germany").type("HYBRID").build()
            ));
        }

        // ── Employees ─────────────────────────────────────────
        if (employeeRepo.count() == 0) {
            // Fetch departments and locations by index (saved in order above)
            List<Department>  depts = departmentRepo.findAll();
            List<JobLocation> locs  = locationRepo.findAll();

            // Helper: get by 0-based index
            Department eng  = depts.get(0); // Engineering
            Department hr   = depts.get(1); // Human Resources
            Department sale = depts.get(2); // Sales
            Department mkt  = depts.get(3); // Marketing
            Department fin  = depts.get(4); // Finance
            Department prod = depts.get(5); // Product

            JobLocation mumbai    = locs.get(0);
            JobLocation bangalore = locs.get(1);
            JobLocation remoteIn  = locs.get(2);
            JobLocation london    = locs.get(3);
            JobLocation nyc       = locs.get(4);
            JobLocation singapore = locs.get(5);
            JobLocation berlin    = locs.get(7);

            employeeRepo.saveAll(List.of(
                    Employee.builder().name("Riya Sharma").email("riya.sharma@nexushr.com")
                            .phone("+91-9876543210").position("Senior Engineer")
                            .department(eng).jobLocation(bangalore).build(),
                    Employee.builder().name("Arjun Mehta").email("arjun.mehta@nexushr.com")
                            .phone("+91-9876543211").position("Product Manager")
                            .department(prod).jobLocation(mumbai).build(),
                    Employee.builder().name("Priya Nair").email("priya.nair@nexushr.com")
                            .phone("+91-9876543212").position("HR Specialist")
                            .department(hr).jobLocation(mumbai).build(),
                    Employee.builder().name("David Lee").email("david.lee@nexushr.com")
                            .phone("+44-7911123456").position("Sales Executive")
                            .department(sale).jobLocation(london).build(),
                    Employee.builder().name("Emily Carter").email("emily.carter@nexushr.com")
                            .phone("+1-2125550101").position("Marketing Lead")
                            .department(mkt).jobLocation(nyc).build(),
                    Employee.builder().name("Rohit Verma").email("rohit.verma@nexushr.com")
                            .phone("+91-9876543213").position("Finance Analyst")
                            .department(fin).jobLocation(remoteIn).build(),
                    Employee.builder().name("Sakura Tanaka").email("sakura.tanaka@nexushr.com")
                            .phone("+65-91234567").position("Software Engineer")
                            .department(eng).jobLocation(singapore).build(),
                    Employee.builder().name("Carlos Gomez").email("carlos.gomez@nexushr.com")
                            .phone("+1-2125550102").position("Business Analyst")
                            .department(prod).jobLocation(nyc).build(),
                    Employee.builder().name("Nina Patel").email("nina.patel@nexushr.com")
                            .phone("+91-9876543214").position("Backend Developer")
                            .department(eng).jobLocation(bangalore).build(),
                    Employee.builder().name("James Wilson").email("james.wilson@nexushr.com")
                            .phone("+44-7911123457").position("Sales Manager")
                            .department(sale).jobLocation(london).build(),
                    Employee.builder().name("Aisha Khan").email("aisha.khan@nexushr.com")
                            .phone("+91-9876543215").position("UI/UX Designer")
                            .department(mkt).jobLocation(remoteIn).build(),
                    Employee.builder().name("Lukas Bauer").email("lukas.bauer@nexushr.com")
                            .phone("+49-30123456").position("DevOps Engineer")
                            .department(eng).jobLocation(berlin).build(),
                    Employee.builder().name("Meera Pillai").email("meera.pillai@nexushr.com")
                            .phone("+91-9876543216").position("HR Manager")
                            .department(hr).jobLocation(mumbai).build(),
                    Employee.builder().name("Oliver Brown").email("oliver.brown@nexushr.com")
                            .phone("+44-7911123458").position("CFO")
                            .department(fin).jobLocation(london).build(),
                    Employee.builder().name("Zara Ahmed").email("zara.ahmed@nexushr.com")
                            .phone("+65-91234568").position("Product Designer")
                            .department(prod).jobLocation(singapore).build()
            ));
        }

        // ── Clients ───────────────────────────────────────────
        if (clientRepo.count() == 0) {
            clientRepo.saveAll(List.of(
                    Client.builder().name("Sanjay Kapoor").company("Infosys Ltd")
                            .email("sanjay.kapoor@infosys.com").phone("+91-8001234567").build(),
                    Client.builder().name("Rachel Green").company("TechCorp USA")
                            .email("rachel.green@techcorp.com").phone("+1-4155550199").build(),
                    Client.builder().name("Tanaka Hiroshi").company("Sony Japan")
                            .email("hiroshi.tanaka@sony.co.jp").phone("+81-3-5555-0101").build(),
                    Client.builder().name("Fatima Al-Hassan").company("Dubai Ventures")
                            .email("fatima@dubaiventures.ae").phone("+971-55-1234567").build(),
                    Client.builder().name("Liam O'Brien").company("Celtic Innovations")
                            .email("liam.obrien@celtic.ie").phone("+353-1-555-0199").build(),
                    Client.builder().name("Mei Lin").company("Alibaba Group")
                            .email("mei.lin@alibaba.com").phone("+86-21-5555-0101").build(),
                    Client.builder().name("Marco Rossi").company("Ferrari SpA")
                            .email("marco.rossi@ferrari.it").phone("+39-02-5555-0101").build(),
                    Client.builder().name("Sophie Dubois").company("Air France")
                            .email("sophie.dubois@airfrance.fr").phone("+33-1-5555-0101").build(),
                    Client.builder().name("Vikram Bose").company("Tata Motors")
                            .email("vikram.bose@tatamotors.com").phone("+91-8001234568").build(),
                    Client.builder().name("Anna Kowalski").company("PKO Bank")
                            .email("anna.kowalski@pkobp.pl").phone("+48-22-555-0101").build(),
                    Client.builder().name("Chris Martin").company("Spotify AB")
                            .email("chris.martin@spotify.com").phone("+46-8-555-0101").build(),
                    Client.builder().name("Aditya Birla").company("Hindalco Industries")
                            .email("aditya@hindalco.com").phone("+91-8001234569").build()
            ));
        }
    }
}