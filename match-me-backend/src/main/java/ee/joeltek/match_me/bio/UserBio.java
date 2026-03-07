package ee.joeltek.match_me.bio;

import ee.joeltek.match_me.user.UserEntity;
import jakarta.persistence.*;
import lombok.Setter;

@Entity
@Table(name="bios")
public class UserBio {

    @Id
    private Long userId;

    @Setter
    @OneToOne
    @MapsId
    @JoinColumn(name = "user_id")
    private UserEntity user;

    @Column(nullable = true, length = 2000)
    private String aboutMe;

}
