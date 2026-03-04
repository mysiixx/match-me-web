package ee.joeltek.match_me.profile;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/me/profile")
@RequiredArgsConstructor
@CrossOrigin
public class UserProfileController {

    private final UserProfileService userProfileService;

    // TODO: Dev 1 peaks vahetama selle JWT Token-i vastu
    private final Long MOCKED_LOGGED_IN_USER_ID = 1L;

    @GetMapping
    public ResponseEntity<ProfileResponse> getMyProfile() {
        ProfileResponse profile = userProfileService.getProfile(MOCKED_LOGGED_IN_USER_ID);
        return ResponseEntity.ok(profile);
    }

    @PutMapping
    public ResponseEntity<ProfileResponse> updateMyProfile(@RequestBody UpdateProfileRequest request) {
        ProfileResponse updatedProfile = userProfileService.updateProfile(MOCKED_LOGGED_IN_USER_ID, request);
        return ResponseEntity.ok(updatedProfile);
    }
}