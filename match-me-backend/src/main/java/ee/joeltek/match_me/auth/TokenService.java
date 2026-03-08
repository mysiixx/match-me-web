package ee.joeltek.match_me.auth;

import ee.joeltek.match_me.user.UserEntity;
import ee.joeltek.match_me.user.UserRepository;
import ee.joeltek.match_me.user.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.Optional;

// If use @ReguiredArgsConstructor from lombok, then constructor will be generated automatically
// but for now for clarity constructor remains in code.
@Service
public class TokenService {

    private final UserRepository userRepository;
    private final UserService userService;
    private final JwtEncoder jwtEncoder;

    public TokenService(UserRepository userRepository, UserService userService, JwtEncoder jwtEncoder) {
        this.userRepository = userRepository;
        this.userService = userService;
        this.jwtEncoder = jwtEncoder;
    }

    public String login(String email, String password) {

        UserEntity user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        if (!userService.isLoginCorrect(user, password)) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");

        Instant now = Instant.now();
        long expiresIn = 3600L; // 1 hour for now

        var claims = JwtClaimsSet.builder()
                .issuer("match_me_backend")
                .subject(String.valueOf(user.getUserId()))
                .issuedAt(now)
                .expiresAt(now.plusSeconds(expiresIn))
                .build();

        return jwtEncoder.encode(JwtEncoderParameters.from(claims)).getTokenValue();
    }

}
