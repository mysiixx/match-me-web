package ee.joeltek.match_me.connection;

import java.util.List;

import org.springframework.stereotype.Service;

import ee.joeltek.match_me.common.InvalidOperationException;
import ee.joeltek.match_me.common.ResourceExistsException;
import ee.joeltek.match_me.common.ResourceNotFoundException;
import ee.joeltek.match_me.user.UserRepository;
import lombok.RequiredArgsConstructor;


@Service
@RequiredArgsConstructor
public class ConnectionService {
    private final ConnectionRepository connectionRepository;
    private final UserRepository userRepository;


    public List<ConnectionEntity> getAllConnections() {
        return connectionRepository.findAll();
    }

    public ConnectionEntity requestConnection(Long senderId, Long receiverId) {
        if(senderId.equals(receiverId)) throw new InvalidOperationException("You cannot connect with yourself");
        
        if(!userRepository.existsById(senderId)) throw new ResourceNotFoundException("Sender not found");
        if(!userRepository.existsById(receiverId)) throw new ResourceNotFoundException("Reciever not found");
        
        // Make user1Id always the lower number and user2Id higher number for validation checks
        Long user1Id = Math.min(senderId, receiverId);
        Long user2Id = Math.max(senderId, receiverId);

        boolean connectionExists = connectionRepository.existsByUser1IdAndUser2Id(user1Id, user2Id);
        if(connectionExists) {
            throw new ResourceExistsException("Connection request already exists");
        }

        ConnectionEntity connection = new ConnectionEntity(user1Id, user2Id, senderId);
        return connectionRepository.save(connection);
    }

    public ConnectionEntity acceptConnection(Long connectionId) {
        // TODO: Connection accept
        return null;
    }

    public ConnectionEntity rejectConnection(Long connectionId) {
        // TODO: Connection reject
        return null;
    }
}