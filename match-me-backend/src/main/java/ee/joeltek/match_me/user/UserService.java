package ee.joeltek.match_me.user;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@RequiredArgsConstructor
@Service
public class UserService {
    private final UserRepository userRepository;

    public List<UserEntity> getAllUsers() {
        return userRepository.findAll();
    }

    public UserEntity createUser(String email, String displayName) {
        UserEntity user = new UserEntity(email, displayName);
        return userRepository.save(user);
    }
}
