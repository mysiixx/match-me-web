package ee.joeltek.match_me.profile;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserProfileService {

    private final UserProfileRepository userProfileRepository;

    public ProfileResponse getProfile(Long userId) {
        UserProfile profile = userProfileRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Profile not found for user: " + userId));

        return mapToDto(profile);
    }

    public ProfileResponse updateProfile(Long userId, UpdateProfileRequest request) {
        UserProfile profile = userProfileRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Profile not found for user: " + userId));
        profile.setDisplayName(request.getDisplayName());
        profile.setFirstName(request.getFirstName());
        profile.setLastName(request.getLastName());
        profile.setProfilePictureUrl(request.getProfilePictureUrl());
        profile.setLocation(request.getLocation());
        profile.setBirthDate(request.getBirthDate());
        profile.setAboutMe(request.getAboutMe());
        profile.setArchetype(request.getArchetype());

        UserProfile updatedProfile = userProfileRepository.save(profile);
        return mapToDto(updatedProfile);
    }

    private ProfileResponse mapToDto(UserProfile profile) {
        ProfileResponse dto = new ProfileResponse();
        dto.setDisplayName(profile.getDisplayName());
        dto.setFirstName(profile.getFirstName());
        dto.setLastName(profile.getLastName());
        dto.setProfilePictureUrl(profile.getProfilePictureUrl());
        dto.setLocation(profile.getLocation());
        dto.setBirthDate(profile.getBirthDate());
        dto.setAboutMe(profile.getAboutMe());
        profile.setArchetype(profile.getArchetype());
        return dto;
    }
}