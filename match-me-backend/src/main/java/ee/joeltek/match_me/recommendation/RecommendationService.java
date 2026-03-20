package ee.joeltek.match_me.recommendation;

import ee.joeltek.match_me.bio.BioRepository;
import ee.joeltek.match_me.bio.BioService;
import ee.joeltek.match_me.bio.UserBio;
import ee.joeltek.match_me.profile.ProfileImageResolver;
import ee.joeltek.match_me.profile.UserProfile;
import ee.joeltek.match_me.profile.UserProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RecommendationService {

    private final BioRepository bioRepository;
    private final BioService bioService;
    private final UserProfileRepository userProfileRepository;
    private final DismissedRecommendationRepository dismissedRepository;
    private final ProfileImageResolver profileImageResolver;

    public List<RecommendationResponse> getRecommendationsForUser(Long currentUserId) {
        UserBio currentUserBio = bioRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("Bio not found for user: " + currentUserId));

        List<UserBio> allOtherBios = bioRepository.findAllByUserIdNot(currentUserId);

        List<Long> dismissedUserIds = dismissedRepository.findAllByUserId(currentUserId)
                .stream()
                .map(DismissedRecommendation::getDismissedUserId)
                .toList();

        List<RecommendationResponse> recommendations = new ArrayList<>();

        for (UserBio otherBio : allOtherBios) {
            if (dismissedUserIds.contains(otherBio.getUserId())) {
                continue;
            }

            double matchPercentage = bioService.calculateMatchPercentage(currentUserBio, otherBio);
            UserProfile otherProfile = userProfileRepository.findById(otherBio.getUserId()).orElse(null);

            if (otherProfile != null) {
                recommendations.add(new RecommendationResponse(
                        otherProfile.getUserId(),
                        otherProfile.getDisplayName(),
                        profileImageResolver.resolveProfileImageUrl(otherProfile),
                        otherProfile.getArchetype(),
                        matchPercentage
                ));
            }
        }

        recommendations.sort(Comparator.comparingDouble(RecommendationResponse::getMatchPercentage).reversed());
        return recommendations;
    }

    public void dismissRecommendation(Long userId, Long targetUserId) {
        if (!dismissedRepository.existsByUserIdAndDismissedUserId(userId, targetUserId)) {
            dismissedRepository.save(new DismissedRecommendation(userId, targetUserId));
        }
    }

    public boolean isRecommendedForUser(Long currentUserId, Long targetUserId) {
        return getRecommendationsForUser(currentUserId)
                .stream()
                .anyMatch(r -> r.getUserId().equals(targetUserId));
    }
}