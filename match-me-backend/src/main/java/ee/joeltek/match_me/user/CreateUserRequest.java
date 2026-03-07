package ee.joeltek.match_me.user;

import lombok.Data;

@Data
public class CreateUserRequest {

    private String email;
    private String displayName;
    private String password;

}
