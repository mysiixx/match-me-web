package ee.joeltek.match_me.profile;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.jdbc.JdbcTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.springframework.boot.test.context.SpringBootTest.WebEnvironment.MOCK;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@AutoConfigureMockMvc
@SpringBootTest(webEnvironment = MOCK)
public class UsersIdProfileControllerIntegrationTests {

    private record RegisteredUser(Long id, String token) {
    }

    @Autowired
    private MockMvc mockMvc;

    @BeforeEach
    void clearDatabase(@Autowired JdbcTemplate jdbcTemplate) {
        JdbcTestUtils.deleteFromTables(jdbcTemplate, "dismissed_recommendations");
        JdbcTestUtils.deleteFromTables(jdbcTemplate, "recommendations");
        JdbcTestUtils.deleteFromTables(jdbcTemplate, "connections");
        JdbcTestUtils.deleteFromTables(jdbcTemplate, "bios");
        JdbcTestUtils.deleteFromTables(jdbcTemplate, "profiles");
        JdbcTestUtils.deleteFromTables(jdbcTemplate, "users");
    }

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

    private void completeProfileAndBio(String token) throws Exception {
        String displayName = "Name" + (1000 + (int) (Math.random() * 9000));
        String profile = """
                {
                  "aboutMe": "I enjoy live music and long walks.",
                  "birthDate": "1998-04-12",
                  "displayName": "%s",
                  "firstName": "Mia",
                  "lastName": "Stone",
                  "location": "Tallinn"
                }
                """.formatted(displayName);

        mockMvc.perform(patch("/me/profile")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + token)
                        .content(profile))
                .andExpect(status().isOk());

        String bio = """
                {"answers": [
                    3, 8, 5,
                    8, 3, 7,
                    9, 2, 6,
                    4, 8, 2,
                    5, 9, 3,
                    7, 10, 4
                ]}
                """;

        mockMvc.perform(put("/me/bio")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + token)
                        .content(bio))
                .andExpect(status().isOk());
    }

    private Long createPendingConnection(RegisteredUser sender, RegisteredUser receiver) throws Exception {
        MvcResult requestConnectResult = mockMvc.perform(post("/connections")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + sender.token())
                        .content("""
                                {
                                  "targetUserId": %d
                                }
                                """.formatted(receiver.id())))
                .andExpect(status().isCreated())
                .andReturn();

        String responseBody = requestConnectResult.getResponse().getContentAsString();
        return Long.valueOf(JsonPath.read(responseBody, "$.id").toString());
    }

    private void acceptConnection(Long connectionId, RegisteredUser receiver) throws Exception {
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch("/connections/" + connectionId)
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + receiver.token())
                        .content("""
                                {
                                  "status": "ACCEPTED"
                                }
                                """))
                .andExpect(status().isOk());
    }

    @Test
    void getNonexistingUserProfileReturns404() throws Exception {
        RegisteredUser user = registerAndLogin(uniqueEmail(), "user1parool");

        mockMvc.perform(get("/users/99999/profile")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user.token()))
                .andExpect(status().isNotFound());
    }

    @Test
    void getUserProfileWithoutRecommendationSnapshotReturns404() throws Exception {
        RegisteredUser user1 = registerAndLogin(uniqueEmail(), "user1parool");
        RegisteredUser user2 = registerAndLogin(uniqueEmail(), "user2parool");

        completeProfileAndBio(user1.token());
        completeProfileAndBio(user2.token());

        mockMvc.perform(get("/users/" + user2.id() + "/profile")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user1.token()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.displayName").doesNotExist())
                .andExpect(jsonPath("$.aboutMe").doesNotExist());
    }

    @Test
    void getUserProfileInRecommendationsListReturns200() throws Exception {
        RegisteredUser user1 = registerAndLogin(uniqueEmail(), "user1parool");
        RegisteredUser user2 = registerAndLogin(uniqueEmail(), "user2parool");

        completeProfileAndBio(user1.token());
        completeProfileAndBio(user2.token());

        mockMvc.perform(get("/recommendations")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user1.token()))
                .andExpect(status().isOk());

        mockMvc.perform(get("/users/" + user2.id() + "/profile")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user1.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.displayName").exists())
                .andExpect(jsonPath("$.firstName").exists())
                .andExpect(jsonPath("$.lastName").exists())
                .andExpect(jsonPath("$.profilePictureUrl").hasJsonPath())
                .andExpect(jsonPath("$.location").exists())
                .andExpect(jsonPath("$.birthDate").exists())
                .andExpect(jsonPath("$.aboutMe").exists())
                .andExpect(jsonPath("$.archetype").exists());
    }

    @Test
    void getUserProfileWithPendingConnectionReturns200() throws Exception {
        RegisteredUser user1 = registerAndLogin(uniqueEmail(), "user1parool");
        RegisteredUser user2 = registerAndLogin(uniqueEmail(), "user2parool");

        completeProfileAndBio(user1.token());
        completeProfileAndBio(user2.token());

        mockMvc.perform(get("/recommendations")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user1.token()))
                .andExpect(status().isOk());

        createPendingConnection(user1, user2);

        mockMvc.perform(get("/users/" + user2.id() + "/profile")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user1.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.displayName").exists())
                .andExpect(jsonPath("$.aboutMe").exists());
    }

    @Test
    void getUserProfileWithIncomingPendingConnectionReturns200() throws Exception {
        RegisteredUser user1 = registerAndLogin(uniqueEmail(), "user1parool");
        RegisteredUser user2 = registerAndLogin(uniqueEmail(), "user2parool");

        completeProfileAndBio(user1.token());
        completeProfileAndBio(user2.token());

        mockMvc.perform(get("/recommendations")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user2.token()))
                .andExpect(status().isOk());

        createPendingConnection(user2, user1);

        mockMvc.perform(get("/users/" + user2.id() + "/profile")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user1.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.displayName").exists())
                .andExpect(jsonPath("$.aboutMe").exists());
    }

    @Test
    void getConnectedUserProfileReturns200() throws Exception {
        RegisteredUser user1 = registerAndLogin(uniqueEmail(), "user1parool");
        RegisteredUser user2 = registerAndLogin(uniqueEmail(), "user2parool");

        completeProfileAndBio(user1.token());
        completeProfileAndBio(user2.token());

        mockMvc.perform(get("/recommendations")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user1.token()))
                .andExpect(status().isOk());

        Long connectionId = createPendingConnection(user1, user2);
        acceptConnection(connectionId, user2);

        mockMvc.perform(get("/users/" + user2.id() + "/profile")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user1.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.displayName").exists())
                .andExpect(jsonPath("$.aboutMe").exists());
    }

    @Test
    void getExistingButNotVisibleUserProfileReturns404() throws Exception {
        RegisteredUser user1 = registerAndLogin(uniqueEmail(), "user1parool");
        RegisteredUser user2 = registerAndLogin(uniqueEmail(), "user2parool");

        completeProfileAndBio(user1.token());
        completeProfileAndBio(user2.token());

        mockMvc.perform(get("/users/" + user2.id() + "/profile")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user1.token()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.displayName").doesNotExist())
                .andExpect(jsonPath("$.aboutMe").doesNotExist());
    }
}
