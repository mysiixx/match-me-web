package ee.joeltek.match_me.connection.dto;

import java.time.Instant;

import ee.joeltek.match_me.connection.ConnectionEntity;
import ee.joeltek.match_me.connection.ConnectionStatus;
import lombok.Data;
import lombok.NoArgsConstructor;


@Data
@NoArgsConstructor
public class ConnectionResponseDTO {
    private Long id;
    private Long senderId;
    private Long receiverId;
    private ConnectionStatus status;
    private Instant createdAt;
    private Instant updatedAt;
    

    // For mapping in controller
    public ConnectionResponseDTO(ConnectionEntity entity) {
        this.id = entity.getId();
        this.senderId = entity.getSenderId();
        this.receiverId = entity.getReceiverId();
        this.status = entity.getStatus();
        this.createdAt = entity.getCreatedAt();
        this.updatedAt = entity.getUpdatedAt();
    }
}