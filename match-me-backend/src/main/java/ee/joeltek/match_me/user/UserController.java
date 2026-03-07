package ee.joeltek.match_me.user;

import ee.joeltek.match_me.user.dto.CurrentUserResponse;
import lombok.RequiredArgsConstructor;

import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.*;


@RequiredArgsConstructor
@RestController
@RequestMapping("/users")
@CrossOrigin //for separate frontend eq. localhost:3000
public class UserController {

}
