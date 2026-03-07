package ee.joeltek.match_me.user;
import ee.joeltek.match_me.profile.UserProfile;
import ee.joeltek.match_me.profile.UserProfileRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RequiredArgsConstructor
@Service
public class UserService {
    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private BCryptPasswordEncoder bPasswordEncoder;

    @Transactional
    public UserEntity createUser(String email, String displayName, String password) {

        String passwordHash = bPasswordEncoder.encode(password);
        var findUser = userRepository.findByEmail(email);
        if (findUser.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email already exists.");
        }

        UserEntity user = new UserEntity(email, passwordHash);
        userRepository.save(user);

        UserProfile profile = new UserProfile(user, displayName);
        userProfileRepository.save(profile);

        return user;
    }
}
