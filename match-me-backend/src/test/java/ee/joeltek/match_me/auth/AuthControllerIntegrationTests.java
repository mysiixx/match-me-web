package ee.joeltek.match_me.auth;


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
public class AuthControllerIntegrationTests {
    @Autowired
    private MockMvc mockMvc;

    private String uniqueEmail() {
        return "user-" + UUID.randomUUID() + "@email.com";
    }

    private String registerAndLoginAndGetToken(String email, String password) throws Exception {
        mockMvc.perform(post("/register")
                        .contentType(APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isCreated());

        MvcResult loginResult = mockMvc.perform(post("/login")
                        .contentType(APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isString())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();

        return JsonPath.read(loginResult.getResponse().getContentAsString(), "$.token");
    }

    @Test
    void registerNewUserSuccessful() throws Exception {
        String email = uniqueEmail();
        mockMvc.perform(post("/register")
                        .contentType(APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"raskeParool\"}"))
                .andExpect(status().isCreated());
    }

    @Test
    void registerWithExistingEmailFails() throws Exception {
        String email = uniqueEmail();
        mockMvc.perform(post("/register")
                        .contentType(APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"raskeParool\"}"))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/register")
                        .contentType(APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"raskeParool\"}"))
                .andExpect(status().isConflict());
    }

    @Test
    void login() throws Exception {
        String email = uniqueEmail();
        String password = "raskeParool";
        mockMvc.perform(post("/register")
                        .contentType(APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/login")
                        .contentType(APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").exists())
                .andExpect(jsonPath("$.token").isString())
                .andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    void loginWithEmptyBodyReturns400() throws Exception {

        mockMvc.perform(post("/login")
                        .contentType(APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.token").doesNotExist())
                .andExpect(jsonPath("$.email").doesNotExist())
                .andExpect(jsonPath("$.passwordHash").doesNotExist())
                .andExpect(jsonPath("$.trace").doesNotExist());
    }

    @Test
    void protectedEndpointIsUnaccessibleWithoutToken() throws Exception {
        mockMvc.perform(get("/me/profile"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void profileAccessibleWithToken() throws Exception {
        String token = registerAndLoginAndGetToken(uniqueEmail(), "raskeParool");
        mockMvc.perform(get("/me/profile")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    void connectionsAccessibleWithToken() throws Exception {
        String token = registerAndLoginAndGetToken(uniqueEmail(), "raskeParool");
        mockMvc.perform(get("/connections")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    void getMeWithInvalidTokenReturns401() throws Exception {
        mockMvc.perform(get("/me")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + "eyJhbGciOiJSUzI1NiJ1.eyJpc3MiOiJtYXRjaF9tZV9iYWNrZW5kIiwic3ViIjoiNiIsImV4cCI6MTc3MzUxNTc5NSwiaWF0IjoxNzczNTEyMTk1fQ.pMJEVKeoc-ZQQ6u0DBN5GmdJfXMyn9F2RfIC1i3okDKUVvry-l1VKbPmnJMcddwgqjobjT0FZnph6MBlILpf0lJLzERKDaz2avi2N_A7LT8X0AwfdcqhMrz9bwvm45s5a84gMdvI-HwMzbmTjclPxSP4arGFjFNSnz5W8SfrOEuY6zl0hMMmkXNyC6Hvl35LpuCPS50l1lP5FwRi3ZZGpAmqkeTCflKsXFIpooeZy9I4o1kehnH8ivkJobivJd3w7EvnxUvJGQQTa_u_ky7PQJr4uqWXbUCMAgcGOL-EgZ7ckd0gB_rPc9jH8nooPL4zAL1LQRFUQo-9YkcmBwmqHg"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.token").doesNotExist())
                .andExpect(jsonPath("$.email").doesNotExist())
                .andExpect(jsonPath("$.passwordHash").doesNotExist())
                .andExpect(jsonPath("$.trace").doesNotExist());
    }

}
