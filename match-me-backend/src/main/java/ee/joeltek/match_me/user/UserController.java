package ee.joeltek.match_me.user;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/users")
@CrossOrigin //for separate frontend eq. localhost:3000
public class UserController {
    private final UserService userService;

    @GetMapping
    public List<UserEntity> getAllUsers() {
        return userService.getAllUsers();
    }

    @PostMapping
    public ResponseEntity<UserEntity> createUser(@RequestBody CreateUserRequest request) {
        UserEntity created = userService.createUser(request.getEmail(), request.getDisplayName());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}
