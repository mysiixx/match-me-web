package ee.joeltek.match_me.recommendation;

import ee.joeltek.match_me.bio.BioRepository;
import ee.joeltek.match_me.bio.BioService;
import ee.joeltek.match_me.bio.UserBio;
import ee.joeltek.match_me.location.UserLocationRepository;
import ee.joeltek.match_me.common.BusinessRuleException;
import ee.joeltek.match_me.connection.ConnectionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RecommendationService {

    private final BioRepository bioRepository;
    private final BioService bioService;
    private final DismissedRecommendationRepository dismissedRepository;
    private final RecommendationRepository recommendationRepository;
    private final UserLocationRepository userLocationRepository;
    private final ConnectionRepository connectionRepository;

    @Transactional
    public List<RecommendationResponse> getRecommendationsForUser(Long userId) {
        // 1. Check if we already have recommendations generated
        List<Recommendation> existingRecs = recommendationRepository.findAllByOwnerUserIdOrderByRankOrderAsc(userId);
        if (!existingRecs.isEmpty()) {
            return existingRecs.stream().map(r -> new RecommendationResponse(r.getRecommendedUserId(), r.getScore())).toList();
        }

        // 2. Validate prerequisites (Must have a Bio and Location)
        UserBio myBio = validateRecommendationPrerequisites(userId);

        // 3. GET NEARBY USER IDs
        List<Long> nearbyUserIds = userLocationRepository.findMutualUserIdsWithinRadius(userId);

        // 4. Calculate Match Scores
        record MatchCandidate(Long targetUserId, double score) {}
        List<MatchCandidate> candidates = new ArrayList<>();

        for (Long targetUserId : nearbyUserIds) {

            // Skip if already dismissed or recommended before
            if (dismissedRepository.existsByUserIdAndDismissedUserId(userId, targetUserId) ||
                    recommendationRepository.existsByOwnerUserIdAndRecommendedUserId(userId, targetUserId) ||
                    connectionRepository.existsBySenderIdAndReceiverId(userId, targetUserId) ||
                    connectionRepository.existsBySenderIdAndReceiverId(targetUserId, userId)) {
                continue;
            }

            // Get target's bio and calculate percentage
            bioRepository.findById(targetUserId).ifPresent(targetBio -> {
                double matchPercentage = bioService.calculateMatchPercentage(myBio, targetBio);

                // Optional: Only recommend people with > 50% match
                if (matchPercentage >= 50.0) {
                    candidates.add(new MatchCandidate(targetUserId, matchPercentage));
                }
            });
        }

        // 5. Sort by best match score descending
        candidates.sort(Comparator.comparingDouble(MatchCandidate::score).reversed());

        // 6. Limit to top 10 and save to DB
        List<Recommendation> newRecommendations = new ArrayList<>();
        Instant generatedAt = Instant.now();
        int rank = 1;

        for (MatchCandidate candidate : candidates.stream().limit(10).toList()) {
            Recommendation rec = new Recommendation();
            rec.setOwnerUserId(userId);
            rec.setRecommendedUserId(candidate.targetUserId());
            rec.setScore(candidate.score());
            rec.setRankOrder(rank++);
            rec.setGeneratedAt(generatedAt);
            newRecommendations.add(rec);
        }

        recommendationRepository.saveAll(newRecommendations);

        // 7. Return the response
        return newRecommendations.stream()
                .map(r -> new RecommendationResponse(r.getRecommendedUserId(), r.getScore()))
                .toList();
    }

    private UserBio validateRecommendationPrerequisites(Long userId) {
        if (!userLocationRepository.existsById(userId)) {
            throw new BusinessRuleException(HttpStatus.FORBIDDEN, "Location not set for user: " + userId);
        }
        return bioRepository.findById(userId)
                .orElseThrow(() -> new BusinessRuleException(HttpStatus.FORBIDDEN, "Bio not found for user: " + userId));
    }

    @Transactional
    public void dismissRecommendation(Long userId, Long targetUserId) {
        // Save the dismissal so this user doesn't show up in the feed again
        // And remove the recommendation from database
        if (!dismissedRepository.existsByUserIdAndDismissedUserId(userId, targetUserId)) {
            dismissedRepository.save(new DismissedRecommendation(userId, targetUserId));
            recommendationRepository.deleteByOwnerUserIdAndRecommendedUserId(userId, targetUserId);
        }
    }

    public boolean isRecommended(Long requesterUserId, Long targetUserId) {
        // Checks if a recommendation exists between these two users
        return recommendationRepository.existsByOwnerUserIdAndRecommendedUserId(requesterUserId, targetUserId);
    }
}