package ee.joeltek.match_me.bio;

import ee.joeltek.match_me.profile.UserProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequiredArgsConstructor
public class BioController {

    private final BioService bioService;
    private final BioRepository bioRepository;
    private final UserProfileService userProfileService;

    @PutMapping("/me/bio")
    public ResponseEntity<Map<String, String>> submitBio(
            @Valid @RequestBody BioRequest request,
            JwtAuthenticationToken authentication) {

        Long userId = Long.valueOf(authentication.getToken().getSubject());
        UserBio bio = bioRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Bio not found for user: " + userId));

        Archetype winningArchetype = bioService.updateBioScores(bio, request.getAnswers());
        bioRepository.save(bio);
        userProfileService.updateArchetype(userId, winningArchetype.name());

        return ResponseEntity.ok(Map.of(
                "message", "Bio processed successfully!",
                "archetype", winningArchetype.name()
        ));
    }

    @GetMapping("/me/bio")
    public ResponseEntity<BioResponse> getMyBio(JwtAuthenticationToken authentication) {
        Long userId = Long.valueOf(authentication.getToken().getSubject());
        return fetchBioResponse(userId);
    }

    @GetMapping("/users/{id}/bio")
    public ResponseEntity<BioResponse> getUserBio(@PathVariable("id") Long id) {
        // Here we use the ID from the URL instead of the JWT token!
        return fetchBioResponse(id);
    }

    private ResponseEntity<BioResponse> fetchBioResponse(Long userId) {
        UserBio bio = bioRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Bio not found for user: " + userId));

        BioResponse response = new BioResponse(
                bio.getArchetypeVisionaryScore(),
                bio.getArchetypeChallengerScore(),
                bio.getArchetypeArchitectScore(),
                bio.getArchetypeHarmonizerScore(),
                bio.getArchetypeExplorerScore(),
                bio.getArchetypeExecutorScore()
        );
        return ResponseEntity.ok(response);
    }
}