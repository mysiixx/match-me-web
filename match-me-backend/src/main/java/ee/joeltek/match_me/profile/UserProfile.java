package ee.joeltek.match_me.profile;

import ee.joeltek.match_me.user.UserEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "profile")
public class UserProfile {

    @Id
    @Getter
    private Long userId;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "userId")
    private UserEntity user;

    @Getter
    @Setter
    @Column(nullable = false, unique = true)
    private String displayName;

    @Getter
    @Setter
    private String firstName;

    @Getter
    @Setter
    private String lastName;

    @Getter
    @Setter
    private String profilePictureUrl;

    @Getter
    @Setter
    private String location;

    @Getter
    @Setter
    private LocalDate birthDate;

    @Getter
    @Setter
    @Column(length = 500)
    private String aboutMe;

    public UserProfile() {
    }

    public UserProfile(UserEntity user, String displayName) {
        this.user = user;
        this.displayName = displayName;
    }
}