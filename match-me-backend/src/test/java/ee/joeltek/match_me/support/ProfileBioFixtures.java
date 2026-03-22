package ee.joeltek.match_me.support;

import ee.joeltek.match_me.profile.UserProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@RequiredArgsConstructor
public final class ProfileBioFixtures extends IntegrationTestSupport {

    private final UserProfileRepository userProfileRepository;

    private String randomDisplayName() {
        String candidate;
        do {
            candidate = "Name" + (1000 + (int) (Math.random() * 9000));
        } while (userProfileRepository.existsByDisplayNameIgnoreCase(candidate));
        return candidate;
    }



    public void completeProfile(MockMvc mockMvc, String token) throws Exception{
        String displayName = randomDisplayName();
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
}