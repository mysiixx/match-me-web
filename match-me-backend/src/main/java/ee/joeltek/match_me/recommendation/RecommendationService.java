package ee.joeltek.match_me.recommendation;

import ee.joeltek.match_me.bio.BioRepository;
import ee.joeltek.match_me.bio.BioService;
import ee.joeltek.match_me.bio.UserBio;
import ee.joeltek.match_me.common.BusinessRuleException;
import ee.joeltek.match_me.common.ResourceNotFoundException;
import ee.joeltek.match_me.connection.ConnectionEntity;
import ee.joeltek.match_me.connection.ConnectionRepository;
import ee.joeltek.match_me.connection.ConnectionService;
import ee.joeltek.match_me.connection.ConnectionStatus;
import ee.joeltek.match_me.profile.UserProfile;
import ee.joeltek.match_me.profile.UserProfileRepository;
import ee.joeltek.match_me.profile.UserProfileService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Stream;

@Service
@RequiredArgsConstructor
public class RecommendationService {

    private final BioRepository bioRepository;
    private final BioService bioService;
    private final DismissedRecommendationRepository dismissedRepository;
    private final RecommendationRepository recommendationRepository;
    private final UserProfileRepository userProfileRepository;
    private final UserProfileService userProfileService;
    private final ConnectionService connectionService;

    record RecommendationCandidate(Long userId, double score) {
    }

    @Transactional
    public List<RecommendationResponse> getRecommendationsForUser(Long currentUserId) {

        List<RecommendationCandidate> candidates = buildAndPersistRecommendations(currentUserId);
        List<RecommendationResponse> recommendations = new ArrayList<>();
        //update recommendations response
        for (RecommendationCandidate candidate : candidates) {
            RecommendationResponse recommendation = new RecommendationResponse(candidate.userId());
            recommendations.add(recommendation);
        }
        return recommendations;
    }

    @Transactional
    public void dismissRecommendation(Long userId, Long targetUserId) {
        if (!dismissedRepository.existsByUserIdAndDismissedUserId(userId, targetUserId)) {
            dismissedRepository.save(new DismissedRecommendation(userId, targetUserId));
            buildAndPersistRecommendations(userId);
        }
    }

    List<RecommendationCandidate> buildAndPersistRecommendations(Long userId) {

        UserBio currentUserBio = validateRecommendationPrerequisites(userId);

        List<Long> userIdsLocatedInSameCity = userProfileService.usersInSameCity(userId);

        List<UserBio> allOtherBios = bioRepository.findAllByUserIdNot(userId);

        List<Long> dismissedUserIds = dismissedRepository.findAllByUserId(userId)
                .stream()
                .map(DismissedRecommendation::getDismissedUserId)
                .toList();

        List<Long> connectedAndPendingUsersIds = connectionService.getUsersWithPendingOrAcceptedConnection(userId);

        List<RecommendationCandidate> candidates = new ArrayList<>();

        for (UserBio otherBio : allOtherBios) {
            //skip users outside location criteria (same city for now)
            if (!userIdsLocatedInSameCity.contains(otherBio.getUserId())) continue;
            //skip users in dismissed list
            if (dismissedUserIds.contains(otherBio.getUserId())) continue;
            //skip already connected/connection pending users
            if (connectedAndPendingUsersIds.contains(otherBio.getUserId())) continue;
            //calculate match
            double matchPercentage = bioService.calculateMatchPercentage(currentUserBio, otherBio);
            //collect all to list
            RecommendationCandidate candidate = new RecommendationCandidate(otherBio.getUserId(), matchPercentage);
            candidates.add(candidate);
        }

        //sort and pick max 10 candidates
        candidates = candidates.stream()
                .sorted(Comparator.comparingDouble(RecommendationCandidate::score).reversed())
                .limit(10)
                .toList();

        //Save recommendations to database
        //1. delete old records if exists
        recommendationRepository.deleteAllByOwnerUserId(userId);
        recommendationRepository.flush();

        //2.save
        List<Recommendation> recommendationList = new ArrayList<>();
        Instant generatedAt = Instant.now();
        for (int i = 0; i < candidates.size(); i++) {
            RecommendationCandidate currentCandidate = candidates.get(i);
            Recommendation currentRecommendation = new Recommendation();

            currentRecommendation.setOwnerUserId(userId);
            currentRecommendation.setRecommendedUserId(currentCandidate.userId());
            currentRecommendation.setScore(currentCandidate.score());
            currentRecommendation.setRankOrder(i + 1);
            currentRecommendation.setGeneratedAt(generatedAt);

            recommendationList.add(currentRecommendation);
        }
        recommendationRepository.saveAll(recommendationList);

        return candidates;
    }

    private UserBio validateRecommendationPrerequisites(Long userId) {

        UserProfile userProfile = userProfileRepository.findById(userId).orElseThrow(() -> new BusinessRuleException(HttpStatus.FORBIDDEN, "Profile not found for user: " + userId));
        if (!userProfileService.isProfileComplete(userProfile))
            throw new BusinessRuleException(HttpStatus.FORBIDDEN, "Profile not complete for user: " + userId);
        return bioRepository.findById(userId).orElseThrow(() -> new BusinessRuleException(HttpStatus.FORBIDDEN, "Bio not found for user: " + userId));
    }

    public boolean isRecommended(Long requesterUserId, Long targetUserId) {
        return recommendationRepository.existsByOwnerUserIdAndRecommendedUserId(requesterUserId, targetUserId);
    }

}