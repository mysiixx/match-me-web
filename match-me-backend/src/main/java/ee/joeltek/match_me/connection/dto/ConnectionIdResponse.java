package ee.joeltek.match_me.connection.dto;

import ee.joeltek.match_me.connection.ConnectionEntity;
import lombok.Data;

@Data
public class ConnectionIdResponse {
    private Long id;
    private Long senderId;
    private Long receiverId;

    public ConnectionIdResponse(ConnectionEntity entity) {
        this.id = entity.getId();
        this.senderId = entity.getSenderId();
        this.receiverId = entity.getReceiverId();
    }
}
