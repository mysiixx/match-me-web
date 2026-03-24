package ee.joeltek.match_me.profile;

import ee.joeltek.match_me.support.IntegrationTestSupport;
import org.junit.jupiter.api.Test;


import java.util.HashMap;
import java.util.Map;

import static ee.joeltek.match_me.support.ProfileBioFixtures.completeProfile;
import static ee.joeltek.match_me.support.ProfileBioFixtures.updateProfile;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

public class MeProfileControllerIntegrationTests extends IntegrationTestSupport {


    @Test
    void getMyProfileReturnsCurrentUsersProfile() throws Exception {
        RegisteredUser user = registerAndLogin();
        ProfileFixtureData expected = completeProfile(mockMvc, user.token());

        mockMvc.perform(get("/me/profile")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", authHeaderValue(user)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.displayName").value(expected.displayName()))
                .andExpect(jsonPath("$.firstName").value(expected.firstName()))
                .andExpect(jsonPath("$.lastName").value(expected.lastName()))
                .andExpect(jsonPath("$.location").value(expected.location()))
                .andExpect(jsonPath("$.birthDate").value(expected.birthDate()))
                .andExpect(jsonPath("$.aboutMe").value(expected.aboutMe()));
    }

    @Test
    void getMyProfileWithoutTokenReturns401() throws Exception {
        RegisteredUser user = registerAndLogin();
        ProfileFixtureData expected = completeProfile(mockMvc, user.token());

        mockMvc.perform(get("/me/profile")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", ""))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.token").doesNotExist())
                .andExpect(jsonPath("$.email").doesNotExist())
                .andExpect(jsonPath("$.passwordHash").doesNotExist())
                .andExpect(jsonPath("$.trace").doesNotExist());
    }

    @Test
    void updateMyProfileFirstTimeReturnsUpdatedProfile() throws Exception{
        RegisteredUser user = registerAndLogin();
        completeProfile(mockMvc, user.token());
        Map<String, String> profileUpdateData = new HashMap<>();
        profileUpdateData.put("displayName", "John Doe");
        profileUpdateData.put("firstName", "John");
        profileUpdateData.put("lastName", "Doe");
        profileUpdateData.put("birthDate", "1999-04-12");
        profileUpdateData.put("location", "London");
        profileUpdateData.put("aboutMe", "Nothing to say.");

        updateProfile(mockMvc, user.token(), profileUpdateData);

        mockMvc.perform(get("/me/profile")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", authHeaderValue(user)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.displayName").value(profileUpdateData.get("displayName")))
                .andExpect(jsonPath("$.firstName").value(profileUpdateData.get("firstName")))
                .andExpect(jsonPath("$.lastName").value(profileUpdateData.get("lastName")))
                .andExpect(jsonPath("$.location").value(profileUpdateData.get("location")))
                .andExpect(jsonPath("$.birthDate").value(profileUpdateData.get("birthDate")))
                .andExpect(jsonPath("$.aboutMe").value(profileUpdateData.get("aboutMe")));
    }


}
