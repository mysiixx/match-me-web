package ee.joeltek.match_me.connection;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ee.joeltek.match_me.common.BusinessRuleException;
import ee.joeltek.match_me.connection.dto.ConnectionCreateRequest;
import ee.joeltek.match_me.connection.dto.ConnectionIdResponse;
import ee.joeltek.match_me.connection.dto.ConnectionPendingResponse;
import ee.joeltek.match_me.connection.dto.ConnectionResponse;
import ee.joeltek.match_me.connection.dto.ConnectionUpdateRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;


@RestController
@RequiredArgsConstructor
@RequestMapping("/connections")
@CrossOrigin
public class ConnectionController {
    private final ConnectionService connectionService;

    @GetMapping
    public ResponseEntity<List<ConnectionIdResponse>> getAllAccepted(JwtAuthenticationToken auth) {
        Long currentUserId = Long.valueOf(auth.getToken().getSubject());

        return ResponseEntity.ok(
            connectionService.getAllAccepted(currentUserId)
                .stream()
                .map(ConnectionIdResponse::new)
                .toList()
        );
    }

    @GetMapping("/requests")
    public ResponseEntity<List<ConnectionPendingResponse>> getRequests(JwtAuthenticationToken auth) {
        Long currentUserId = Long.valueOf(auth.getToken().getSubject());

        return ResponseEntity.ok(
            connectionService.getAllPendingRequests(currentUserId)
                .stream()
                .map(ConnectionPendingResponse::new)
                .toList()
        );
    }

    @PostMapping
    public ResponseEntity<ConnectionResponse> requestConnection(@Valid @RequestBody ConnectionCreateRequest dto, JwtAuthenticationToken auth) {
        Long senderId = Long.valueOf(auth.getToken().getSubject());

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                    new ConnectionResponse(
                        connectionService.requestConnection(senderId, dto.getTargetUserId())
                ));
    }

    // Accept or reject pending request
    @PatchMapping("/{connectionId}")
    public ResponseEntity<ConnectionResponse> updateConnection(
            @PathVariable("connectionId") @Positive Long connectionId,
            @Valid @RequestBody ConnectionUpdateRequest dto,
            JwtAuthenticationToken auth) {

        Long currentUserId = Long.valueOf(auth.getToken().getSubject());
                
        ConnectionResponse response = switch(dto.getStatus()) {
            case ACCEPTED -> new ConnectionResponse(
                connectionService.acceptConnection(connectionId, currentUserId)
            );
            case REJECTED -> new ConnectionResponse(
                connectionService.rejectConnection(connectionId, currentUserId)
            );
            default -> throw new BusinessRuleException(
                "Invalid status transition: " + dto.getStatus()
            );
        };

        return ResponseEntity.ok(response);
    }

    // Disconnect accepted connection
    @DeleteMapping("/{connectionId}")
    public ResponseEntity<Void> disconnectConnection(@PathVariable("connectionId") @Positive @NotNull Long connectionId, JwtAuthenticationToken auth) {
        Long currentUserId = Long.valueOf(auth.getToken().getSubject());

        connectionService.disconnectConnection(connectionId, currentUserId);
        return ResponseEntity.noContent().build();
    }
}