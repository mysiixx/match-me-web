package ee.joeltek.match_me.support;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.jdbc.JdbcTestUtils;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.springframework.boot.test.context.SpringBootTest.WebEnvironment.MOCK;


@ActiveProfiles("test")
@AutoConfigureMockMvc
@SpringBootTest(webEnvironment = MOCK)
public abstract class IntegrationTestSupport {

    @Autowired
    private MockMvc mockMvc;

    public record RegisteredUser(Long id, String email, String password, String token) {}

    protected String uniqueEmail() {
        return "user-" + UUID.randomUUID() + "@email.com";
    }

    protected String uniquePassword() {
        return UUID.randomUUID().toString();
    }

    protected void clearDatabase(@Autowired JdbcTemplate jdbcTemplate) {
        JdbcTestUtils.deleteFromTables(jdbcTemplate, "dismissed_recommendations");
        JdbcTestUtils.deleteFromTables(jdbcTemplate, "recommendations");
        JdbcTestUtils.deleteFromTables(jdbcTemplate, "connections");
        JdbcTestUtils.deleteFromTables(jdbcTemplate, "bios");
        JdbcTestUtils.deleteFromTables(jdbcTemplate, "profiles");
        JdbcTestUtils.deleteFromTables(jdbcTemplate, "users");
    }

    protected RegisteredUser registerAndLogin() throws Exception {
        return AuthTestHelper.registerAndLogin(mockMvc, uniqueEmail(), uniquePassword());
    }

}
