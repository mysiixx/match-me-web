package ee.joeltek.match_me.support;

import ee.joeltek.match_me.profile.UserProfile;
import ee.joeltek.match_me.profile.UserProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.ObjectMapper;

import java.util.Map;

import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@RequiredArgsConstructor
public final class ProfileBioFixtures extends IntegrationTestSupport {

    private static String randomDisplayName() {
    return "Name" + (1000 + (int) (Math.random() * 9000));
    }

    public static ProfileFixtureData completeProfile(MockMvc mockMvc, String token) throws Exception {
        String displayName = randomDisplayName();
        String firstName = "Mia";
        String lastName = "Stone";
        String location = "Tallinn";
        String birthDate = "1998-04-12";
        String aboutMe = "I enjoy live music and long walks.";

        String profileData = """
        {
          "aboutMe": "%s",
          "birthDate": "%s",
          "displayName": "%s",
          "firstName": "%s",
          "lastName": "%s",
          "location": "%s"
        }
        """.formatted(aboutMe, birthDate, displayName, firstName, lastName, location);

        mockMvc.perform(patch("/me/profile")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + token)
                        .content(profileData))
                .andExpect(status().isOk());
        return new ProfileFixtureData(displayName, firstName, lastName, location, birthDate, aboutMe);
    }
        public static void completeBio(MockMvc mockMvc, String token) throws Exception{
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

    public static void completeProfileAndBio(MockMvc mockMvc, String token) throws Exception{
        completeProfile(mockMvc, token);
        completeBio(mockMvc, token);
    }

    public static void updateProfile(MockMvc mockMvc, String token, Map<String, String> profileData) throws Exception {

        ObjectMapper objectMapper = new ObjectMapper();
        String profileJson = objectMapper.writeValueAsString(profileData);
        mockMvc.perform(patch("/me/profile")
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + token)
                        .content(profileJson))
                .andExpect(status().isOk());
    }
}