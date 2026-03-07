package ee.joeltek.match_me.user;

import ee.joeltek.match_me.profile.UserProfile;
import ee.joeltek.match_me.profile.UserProfileRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;


@RequiredArgsConstructor
@Service
public class UserService {
    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public UserEntity createUser(String email, String displayName, String password) {

        String passwordHash = passwordEncoder.encode(password);
        var findUser = userRepository.findByEmail(email);
        if (findUser.isPresent()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email already exists.");
        }

        UserEntity user = new UserEntity(email, passwordHash);
        userRepository.save(user);

        UserProfile profile = new UserProfile(user, displayName);
        userProfileRepository.save(profile);

        return user;
    }

    public boolean isLoginCorrect(UserEntity user, String rawPassword) {
        return passwordEncoder.matches(rawPassword, user.getPasswordHash());
    }
}
