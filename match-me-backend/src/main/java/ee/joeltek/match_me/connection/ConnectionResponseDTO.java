package ee.joeltek.match_me.connection;

import java.time.Instant;

import lombok.Data;
import lombok.NoArgsConstructor;


@Data
@NoArgsConstructor
public class ConnectionResponseDTO {
    private Long id;
    private Long user1Id;
    private Long user2Id;
    private Long senderId;
    private ConnectionStatus status;
    private Instant createdAt;
    private Instant updatedAt;
    

    // For mapping in controller
    public ConnectionResponseDTO(ConnectionEntity entity) {
        this.id = entity.getId();
        this.user1Id = entity.getUser1Id();
        this.user2Id = entity.getUser2Id();
        this.senderId = entity.getSenderId();
        this.status = entity.getStatus();
        this.createdAt = entity.getCreatedAt();
        this.updatedAt = entity.getUpdatedAt();
    }
}