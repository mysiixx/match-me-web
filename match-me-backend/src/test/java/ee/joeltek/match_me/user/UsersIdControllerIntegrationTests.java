package ee.joeltek.match_me.user;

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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@AutoConfigureMockMvc
@SpringBootTest(webEnvironment = MOCK)
public class UsersIdControllerIntegrationTests {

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

    private UsersIdControllerIntegrationTests.RegisteredUser registerAndLogin(String email, String password) throws Exception {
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

        return new UsersIdControllerIntegrationTests.RegisteredUser(userId, token);
    }

    private void completeProfileAndBio(String token) throws Exception {
        //minimal random, only displayName is generated randomly, to prevent unique constraint exception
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

    @Test
    void getNonexistingUserReturns404() throws Exception {
        UsersIdControllerIntegrationTests.RegisteredUser user = registerAndLogin(uniqueEmail(), "user1parool");

        mockMvc.perform(get("/users/99999")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user.token()))
                .andExpect(status().isNotFound());
    }

    @Test
    void getUserWithoutRecommendationSnapshotReturns404() throws Exception {
        UsersIdControllerIntegrationTests.RegisteredUser user1 = registerAndLogin(uniqueEmail(), "user1parool");
        UsersIdControllerIntegrationTests.RegisteredUser user2 = registerAndLogin(uniqueEmail(), "user2parool");

        completeProfileAndBio(user1.token());
        completeProfileAndBio(user2.token());
        //get user info
        mockMvc.perform(get("/users/" + user2.id())
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user1.token()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.id").doesNotExist())
                .andExpect(jsonPath("$.displayName").doesNotExist())
                .andExpect(jsonPath("$.profilePictureUrl").doesNotExist());
    }

    @Test
    void getUserInRecommendationsListReturns200() throws Exception {
        UsersIdControllerIntegrationTests.RegisteredUser user1 = registerAndLogin(uniqueEmail(), "user1parool");
        UsersIdControllerIntegrationTests.RegisteredUser user2 = registerAndLogin(uniqueEmail(), "user2parool");

        completeProfileAndBio(user1.token());
        completeProfileAndBio(user2.token());

        // request recommendations
        mockMvc.perform(get("/recommendations")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user1.token()))
                .andExpect(status().isOk());

        //get user info
        mockMvc.perform(get("/users/" + user2.id())
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user1.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.displayName").exists())
                .andExpect(jsonPath("$.displayName").isNotEmpty())
                .andExpect(jsonPath("$.profilePictureUrl").hasJsonPath())
                .andExpect(jsonPath("$.profilePictureUrl").isNotEmpty());

    }

    @Test
    void getUserWithPendingConnectionReturns200() throws Exception {
        UsersIdControllerIntegrationTests.RegisteredUser user1 = registerAndLogin(uniqueEmail(), "user1parool");
        UsersIdControllerIntegrationTests.RegisteredUser user2 = registerAndLogin(uniqueEmail(), "user2parool");

        completeProfileAndBio(user1.token());
        completeProfileAndBio(user2.token());
        //request recommendations
        mockMvc.perform(get("/recommendations")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user1.token()))
                .andExpect(status().isOk());
        //request connection
        mockMvc.perform(post("/connections")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user1.token())
                        .content("""
                                {
                                "targetUserId": %d
                                }
                                """.formatted(user2.id())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.senderId").exists())
                .andExpect(jsonPath("$.senderId").isNotEmpty())
                .andExpect(jsonPath("$.senderId").value(user1.id()))
                .andExpect(jsonPath("$.receiverId").exists())
                .andExpect(jsonPath("$.receiverId").isNotEmpty())
                .andExpect(jsonPath("$.receiverId").value(user2.id()))
                .andExpect(jsonPath("$.status").exists())
                .andExpect(jsonPath("$.status").isNotEmpty())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.createdAt").exists())
                .andExpect(jsonPath("$.createdAt").isNotEmpty())
                .andExpect(jsonPath("$.updatedAt").exists())
                .andExpect(jsonPath("$.updatedAt").isNotEmpty());
        //get User with pending connection
        mockMvc.perform(get("/users/" + user2.id())
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user1.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.displayName").exists())
                .andExpect(jsonPath("$.displayName").isNotEmpty())
                .andExpect(jsonPath("$.profilePictureUrl").hasJsonPath())
                .andExpect(jsonPath("$.profilePictureUrl").isNotEmpty());
    }

    @Test
    void getUserWithIncomingPendingConnectionReturns200() throws Exception {
        UsersIdControllerIntegrationTests.RegisteredUser user1 = registerAndLogin(uniqueEmail(), "user1parool");
        UsersIdControllerIntegrationTests.RegisteredUser user2 = registerAndLogin(uniqueEmail(), "user2parool");

        completeProfileAndBio(user1.token());
        completeProfileAndBio(user2.token());
        //user 2 requests recommendations
        mockMvc.perform(get("/recommendations")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user2.token()))
                .andExpect(status().isOk());
        //user 2 requests connection
        mockMvc.perform(post("/connections")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user2.token())
                        .content("""
                                {
                                "targetUserId": %d
                                }
                                """.formatted(user1.id())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.senderId").exists())
                .andExpect(jsonPath("$.senderId").isNotEmpty())
                .andExpect(jsonPath("$.senderId").value(user2.id()))
                .andExpect(jsonPath("$.receiverId").exists())
                .andExpect(jsonPath("$.receiverId").isNotEmpty())
                .andExpect(jsonPath("$.receiverId").value(user1.id()))
                .andExpect(jsonPath("$.status").exists())
                .andExpect(jsonPath("$.status").isNotEmpty())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.createdAt").exists())
                .andExpect(jsonPath("$.createdAt").isNotEmpty())
                .andExpect(jsonPath("$.updatedAt").exists())
                .andExpect(jsonPath("$.updatedAt").isNotEmpty());
        //get User with incoming pending connection
        mockMvc.perform(get("/users/" + user2.id())
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user1.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.displayName").exists())
                .andExpect(jsonPath("$.displayName").isNotEmpty())
                .andExpect(jsonPath("$.profilePictureUrl").hasJsonPath())
                .andExpect(jsonPath("$.profilePictureUrl").isNotEmpty());
    }

    @Test
    void getConnectedUserReturns200() throws Exception {
        UsersIdControllerIntegrationTests.RegisteredUser user1 = registerAndLogin(uniqueEmail(), "user1parool");
        UsersIdControllerIntegrationTests.RegisteredUser user2 = registerAndLogin(uniqueEmail(), "user2parool");

        completeProfileAndBio(user1.token());
        completeProfileAndBio(user2.token());
        //request recommendations
        mockMvc.perform(get("/recommendations")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user1.token()))
                .andExpect(status().isOk());
        //request connection
        MvcResult requestConnectResult = mockMvc.perform(post("/connections")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user1.token())
                        .content("""
                                {
                                "targetUserId": %d
                                }
                                """.formatted(user2.id())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.senderId").exists())
                .andExpect(jsonPath("$.senderId").isNotEmpty())
                .andExpect(jsonPath("$.senderId").value(user1.id()))
                .andExpect(jsonPath("$.receiverId").exists())
                .andExpect(jsonPath("$.receiverId").isNotEmpty())
                .andExpect(jsonPath("$.receiverId").value(user2.id()))
                .andExpect(jsonPath("$.status").exists())
                .andExpect(jsonPath("$.status").isNotEmpty())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.createdAt").exists())
                .andExpect(jsonPath("$.createdAt").isNotEmpty())
                .andExpect(jsonPath("$.updatedAt").exists())
                .andExpect(jsonPath("$.updatedAt").isNotEmpty())
                .andReturn();
        //save connection id
        String responseBody = requestConnectResult.getResponse().getContentAsString();
        Long connectionId = Long.valueOf(JsonPath.read(responseBody, "$.id").toString());
        //user 2 accepts connection
        mockMvc.perform(patch("/connections/" + connectionId)
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user2.token())
                        .content("""
                                {
                                "status": "ACCEPTED"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.senderId").exists())
                .andExpect(jsonPath("$.senderId").isNotEmpty())
                .andExpect(jsonPath("$.senderId").value(user1.id()))
                .andExpect(jsonPath("$.receiverId").exists())
                .andExpect(jsonPath("$.receiverId").isNotEmpty())
                .andExpect(jsonPath("$.receiverId").value(user2.id()))
                .andExpect(jsonPath("$.status").exists())
                .andExpect(jsonPath("$.status").isNotEmpty())
                .andExpect(jsonPath("$.status").value("ACCEPTED"))
                .andExpect(jsonPath("$.createdAt").exists())
                .andExpect(jsonPath("$.createdAt").isNotEmpty())
                .andExpect(jsonPath("$.updatedAt").exists())
                .andExpect(jsonPath("$.updatedAt").isNotEmpty());

        //get connected User
        mockMvc.perform(get("/users/" + user2.id())
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user1.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.displayName").exists())
                .andExpect(jsonPath("$.displayName").isNotEmpty())
                .andExpect(jsonPath("$.profilePictureUrl").hasJsonPath())
                .andExpect(jsonPath("$.profilePictureUrl").isNotEmpty());
    }

    @Test
    void getExistingButNotVisibleUserReturns404() throws Exception {
        UsersIdControllerIntegrationTests.RegisteredUser user1 = registerAndLogin(uniqueEmail(), "user1parool");
        UsersIdControllerIntegrationTests.RegisteredUser user2 = registerAndLogin(uniqueEmail(), "user2parool");

        completeProfileAndBio(user1.token());
        completeProfileAndBio(user2.token());

        //get User
        mockMvc.perform(get("/users/" + user2.id())
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + user1.token()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.id").doesNotExist())
                .andExpect(jsonPath("$.displayName").doesNotExist())
                .andExpect(jsonPath("$.profilePictureUrl").doesNotExist());
    }
}


