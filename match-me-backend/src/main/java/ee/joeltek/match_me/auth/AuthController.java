package ee.joeltek.match_me.auth;

import ee.joeltek.match_me.user.CreateUserRequest;
import ee.joeltek.match_me.user.UserEntity;
import ee.joeltek.match_me.user.UserResponse;
import ee.joeltek.match_me.user.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RequiredArgsConstructor //thanks to this no need to write constructor code
@Controller
public class AuthController {

    private final TokenService tokenService;
    private final UserService userService;

    @PostMapping("/register")
    public ResponseEntity<UserResponse> createNewUser(@RequestBody CreateUserRequest request){
        System.out.println("register endpoint");
        UserEntity newUser = userService.createUser(request.getEmail(), request.getPassword());
        UserResponse response = new UserResponse(
                newUser.getUserId(),
                newUser.getEmail()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }


}
