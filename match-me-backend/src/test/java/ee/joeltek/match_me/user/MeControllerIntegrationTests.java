package ee.joeltek.match_me.user;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.springframework.boot.test.context.SpringBootTest.WebEnvironment.MOCK;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@AutoConfigureMockMvc
@SpringBootTest(webEnvironment = MOCK)
public class MeControllerIntegrationTests {

    private record RegisteredUser(Long id, String token) {}

    @Autowired
    private MockMvc mockMvc;

    private String uniqueEmail() {
        return "user-" + UUID.randomUUID() + "@email.com";
    }

    private RegisteredUser registerAndLogin(String email, String password) throws Exception {
        MvcResult registerResult = mockMvc.perform(post("/register")
                        .contentType(APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isCreated())
                .andReturn();

        MvcResult loginResult = mockMvc.perform(post("/login")
                        .contentType(APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isString())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();

        Long userId = Long.valueOf(JsonPath.read(registerResult.getResponse().getContentAsString(), "$.id").toString());
        String token = JsonPath.read(loginResult.getResponse().getContentAsString(), "$.token");

        return new RegisteredUser(userId, token);
    }

    @Test
    void getMeReturnsSafeUserSummary () throws Exception {
        RegisteredUser user = registerAndLogin(uniqueEmail(), "raskeParool");
        mockMvc.perform(get("/me")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.displayName").exists())
                .andExpect(jsonPath("$.displayName").isNotEmpty())
                .andExpect(jsonPath("$.profilePictureUrl").hasJsonPath());
    }

    @Test
    void getMeDoesNotExposeSensitiveFields () throws Exception {
        RegisteredUser user = registerAndLogin(uniqueEmail(), "raskeParool");
        mockMvc.perform(get("/me")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").doesNotExist())
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
    }

    @Test
    void getMeWithoutTokenReturns401 () throws Exception {

        mockMvc.perform(get("/me")
                .contentType(APPLICATION_JSON))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.token").doesNotExist())
                .andExpect(jsonPath("$.email").doesNotExist())
                .andExpect(jsonPath("$.passwordHash").doesNotExist())
                .andExpect(jsonPath("$.trace").doesNotExist());
    }

    @Test
    void getNotExistingUserProfileReturns404() throws Exception {
        RegisteredUser user = registerAndLogin(uniqueEmail(), "raskeParool");
        mockMvc.perform(get("/users/999999/profile")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user.token()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.email").doesNotExist())
                .andExpect(jsonPath("$.passwordHash").doesNotExist())
                .andExpect(jsonPath("$.trace").doesNotExist());
    }

    @Test
    void getUserByIdReturnsSafeUserSummary() throws Exception {
        RegisteredUser user = registerAndLogin(uniqueEmail(), "raskeParool");
        mockMvc.perform(get("/users/" + user.id())
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(user.id()))
                .andExpect(jsonPath("$.displayName").exists())
                .andExpect(jsonPath("$.displayName").isNotEmpty())
                .andExpect(jsonPath("$.profilePictureUrl").hasJsonPath())
                .andExpect(jsonPath("$.email").doesNotExist())
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
    }

}
