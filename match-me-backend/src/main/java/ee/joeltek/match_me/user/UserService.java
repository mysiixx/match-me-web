package ee.joeltek.match_me.user;
import ee.joeltek.match_me.profile.UserProfile;
import ee.joeltek.match_me.profile.UserProfileRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@RequiredArgsConstructor
@Service
public class UserService {
    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;

    public List<UserEntity> getAllUsers() {
        return userRepository.findAll();
    }

    @Transactional
    public UserEntity createUser(String email, String displayName) {

        UserEntity user = new UserEntity(email);
        user = userRepository.save(user);

        UserProfile profile = new UserProfile(user, displayName);
        userProfileRepository.save(profile);

        return user;
    }
}
