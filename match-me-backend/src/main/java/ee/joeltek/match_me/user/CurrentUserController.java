package ee.joeltek.match_me.user;

import ee.joeltek.match_me.user.dto.CurrentUserResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RequiredArgsConstructor
@RestController
@RequestMapping("/me")
@CrossOrigin
public class CurrentUserController {
    private final UserService userService;

    @GetMapping()
    public CurrentUserResponse getMe(JwtAuthenticationToken authentication) {
        Long userId = Long.valueOf(authentication.getToken().getSubject());
        return userService.getById(userId);
    }
}