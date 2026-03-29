package ee.joeltek.match_me.support;

import com.jayway.jsonpath.JsonPath;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

public final class ConnectionFixtures extends IntegrationTestSupport{

    public static Long createPendingConnection(MockMvc mockMvc, RegisteredUser sender, RegisteredUser receiver) throws Exception {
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

    public static void acceptConnection(MockMvc mockMvc, Long connectionId, RegisteredUser receiver) throws Exception {
        mockMvc.perform(patch("/connections/" + connectionId)
                        .contentType(APPLICATION_JSON)
                        .header("Authorization", "Bearer " + receiver.token())
                        .content("""
                                {
                                  "status": "ACCEPTED"
                                }
                                """))
                .andExpect(status().isOk());
    }

}
