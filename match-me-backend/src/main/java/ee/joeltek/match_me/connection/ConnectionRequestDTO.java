package ee.joeltek.match_me.connection;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;


@Data
public class ConnectionRequestDTO {
    @Positive
    @NotNull(message = "receiverId is required")
    Long receiverId;
}