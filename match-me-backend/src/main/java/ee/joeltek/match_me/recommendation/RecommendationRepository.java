package ee.joeltek.match_me.recommendation;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RecommendationRepository extends JpaRepository<Recommendation, Long> {

    List<Recommendation> findAllByOwnerUserIdOrderByRankOrderAsc(Long ownerUserId);
    boolean existsByOwnerUserIdAndRecommendedUserId(Long ownerUserId, Long recommendedUserId);
    void deleteAllByOwnerUserId(Long ownerUserId);
    boolean existsByOwnerUserId(Long ownerUserId);
}
