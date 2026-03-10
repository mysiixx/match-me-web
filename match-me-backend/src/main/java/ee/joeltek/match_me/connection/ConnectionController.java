package ee.joeltek.match_me.connection;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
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
                connectionService.requestConnection(senderId, dto.getReceiverId())
            )
        );
    }
}