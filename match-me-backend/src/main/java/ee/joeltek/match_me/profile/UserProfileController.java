package ee.joeltek.match_me.profile;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/me/profile")
@RequiredArgsConstructor
@CrossOrigin
public class UserProfileController {

    private final UserProfileService userProfileService;


    @GetMapping
    public ResponseEntity<ProfileResponse> getMyProfile(JwtAuthenticationToken authentication) {
        Long userId = Long.valueOf(authentication.getToken().getSubject());
        ProfileResponse profile = userProfileService.getProfile(userId);
        return ResponseEntity.ok(profile);
    }

    @PutMapping
    public ResponseEntity<ProfileResponse> updateMyProfile(JwtAuthenticationToken authentication, @RequestBody UpdateProfileRequest request) {
        Long userId = Long.valueOf(authentication.getToken().getSubject());
        ProfileResponse updatedProfile = userProfileService.updateProfile(userId, request);
        return ResponseEntity.ok(updatedProfile);
    }
}