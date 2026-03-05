package ee.joeltek.match_me.connection;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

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
}