package ee.joeltek.match_me.recommendation;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class RecommendationResponse {
    private Long userId;
    private String displayName;
    private String profilePictureUrl;
    private String archetype;
    private double matchPercentage;
}