package ee.joeltek.match_me.connection.dto;

import ee.joeltek.match_me.connection.ConnectionEntity;
import ee.joeltek.match_me.connection.ConnectionStatus;
import lombok.Data;
import java.time.Instant;

@Data
public class ConnectionWithUserResponse {
    private Long id;
    private UserSummaryDto user;
    private ConnectionStatus status;
    private Instant createdAt;

    public ConnectionWithUserResponse(ConnectionEntity entity, UserSummaryDto user) {
        this.id = entity.getId();
        this.user = user;
        this.status = entity.getStatus();
        this.createdAt = entity.getCreatedAt();
    }
}