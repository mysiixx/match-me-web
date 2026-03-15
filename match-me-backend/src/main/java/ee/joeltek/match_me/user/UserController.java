package ee.joeltek.match_me.user;

import ee.joeltek.match_me.user.dto.UserResponse;
import lombok.RequiredArgsConstructor;

import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.*;


@RequiredArgsConstructor
@RestController
@CrossOrigin //for separate frontend eq. localhost:3000
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public UserResponse getMe(JwtAuthenticationToken authentication) {
        Long userId = Long.valueOf(authentication.getToken().getSubject());
        return userService.getById(userId);
    }

    @GetMapping("/users/{id}")
    public UserResponse getUserById(@PathVariable Long id, JwtAuthenticationToken authentication) {
        Long requesterUserId = Long.valueOf(authentication.getToken().getSubject());

        //Boolean requestPermitted =
                //Is target in recommended list





        return userService.getById(id);
    }
}
