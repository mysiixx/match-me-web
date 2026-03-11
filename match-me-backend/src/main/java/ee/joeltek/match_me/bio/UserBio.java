package ee.joeltek.match_me.bio;

import ee.joeltek.match_me.user.UserEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name="bios")
public class UserBio {

    @Id
    @Getter
    private Long userId;

    @Setter
    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "userId")
    private UserEntity user;

    @Getter
    @Setter
    @Column
    private int archetypeVisionaryScore;

    @Getter
    @Setter
    @Column
    private int archetypeChallengerScore;

    @Getter
    @Setter
    @Column
    private int archetypeArchitectScore;

    @Getter
    @Setter
    @Column
    private int archetypeHarmonizerScore;

    @Getter
    @Setter
    @Column
    private int archetypeExplorerScore;

    @Getter
    @Setter
    @Column
    private int archetypeExecutorScore;

    public UserBio() {
    }

    public UserBio(UserEntity user) {
        this.user = user;
    }
}
