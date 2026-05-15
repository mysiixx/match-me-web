package ee.joeltek.match_me.connection.dto;

import ee.joeltek.match_me.profile.UserProfile;
import lombok.Data;

@Data
public class UserSummaryDto {
    private Long id;
    private String displayName;
    private String archetype;
    private String profilePictureUrl;
    private String city;

    public UserSummaryDto(UserProfile profile, String profilePictureUrl) {
        if (profile != null) {
            this.id = profile.getUserId();
            this.displayName = profile.getDisplayName();
            this.archetype = profile.getArchetype();
            this.profilePictureUrl = profilePictureUrl;
            this.city = profile.getCity();
        }
    }
}