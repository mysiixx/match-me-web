package ee.joeltek.match_me.connection;

import java.util.List;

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

import ee.joeltek.match_me.common.InvalidStatusTransitionException;
import ee.joeltek.match_me.connection.dto.ConnectionRequestDTO;
import ee.joeltek.match_me.connection.dto.ConnectionResponseDTO;
import ee.joeltek.match_me.connection.dto.ConnectionUpdateDTO;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;


@RestController
@RequiredArgsConstructor
@RequestMapping("/connections")
@CrossOrigin
public class ConnectionController {
    private final ConnectionService connectionService;
    
    @GetMapping
    public ResponseEntity<List<ConnectionResponseDTO>> getAllConnections() {
        return ResponseEntity.ok(
            connectionService.getAllConnections()
                .stream()
                .map(ConnectionResponseDTO::new)
                .toList()
        );
    }

    @PostMapping
    public ResponseEntity<ConnectionResponseDTO> requestConnection(@Valid @RequestBody ConnectionRequestDTO dto, JwtAuthenticationToken auth) {
        Long senderId = Long.valueOf(auth.getToken().getSubject());
        
        return ResponseEntity.ok(
            new ConnectionResponseDTO(
                connectionService.requestConnection(senderId, dto.getTargetUserId())
            )
        );
    }

    // Accept or reject pending request
    @PatchMapping("/{connectionId}")
    public ResponseEntity<ConnectionResponseDTO> updateConnection(
            @PathVariable @Positive Long connectionId,
            @Valid @RequestBody ConnectionUpdateDTO dto,
            JwtAuthenticationToken auth) {

        Long currentUserId = Long.valueOf(auth.getToken().getSubject());
                
        ConnectionResponseDTO response = switch(dto.getStatus()) {
            case ACCEPTED -> new ConnectionResponseDTO(
                connectionService.acceptConnection(connectionId, currentUserId)
            );
            case REJECTED -> new ConnectionResponseDTO(
                connectionService.rejectConnection(connectionId, currentUserId)
            );
            default -> throw new InvalidStatusTransitionException(
                "Invalid status transition: " + dto.getStatus()
            );
        };

        return ResponseEntity.ok(response);
    }

    // Disconnect accepted connection
    @DeleteMapping("/{connectionId}")
    public ResponseEntity<Void> disconnectConnection(@PathVariable @Positive Long connectionId, JwtAuthenticationToken auth) {
        Long currentUserId = Long.valueOf(auth.getToken().getSubject());

        connectionService.disconnectConnection(connectionId, currentUserId);
        return ResponseEntity.noContent().build();
    }
}