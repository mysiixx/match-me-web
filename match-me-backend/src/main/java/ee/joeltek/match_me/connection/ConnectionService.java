package ee.joeltek.match_me.connection;

import java.util.List;

import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;


@Service
@RequiredArgsConstructor
public class ConnectionService {
    private final ConnectionRepository connectionRepository;

    public List<ConnectionEntity> getAllConnections() {
        return connectionRepository.findAll();
    }

    public ConnectionEntity request(Long senderId, Long recieverId) {
        // TODO: Connection request
        return null;
    }

    public ConnectionEntity accept(Long connectionId) {
        // TODO: Connection accept
        return null;
    }

    public ConnectionEntity reject(Long connectionId) {
        // TODO: Connection reject
        return null;
    }
}