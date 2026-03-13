package ee.joeltek.match_me.connection;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ee.joeltek.match_me.common.BusinessRuleException;
import ee.joeltek.match_me.common.InvalidOperationException;
import ee.joeltek.match_me.common.ResourceExistsException;
import ee.joeltek.match_me.common.ResourceNotFoundException;
import ee.joeltek.match_me.common.UnauthorizedOperationException;
import ee.joeltek.match_me.user.UserRepository;
import lombok.RequiredArgsConstructor;


@Service
@RequiredArgsConstructor
public class ConnectionService {
    private final ConnectionRepository connectionRepository;
    private final UserRepository userRepository;


    public List<ConnectionEntity> getAllConnections(Long receiverId) {
        return connectionRepository.findAllByReceiverIdAndStatus(receiverId, ConnectionStatus.ACCEPTED);
    }

    public List<ConnectionEntity> getAllPendingRequests(Long receiverId) {
        return connectionRepository.findAllByReceiverIdAndStatus(receiverId, ConnectionStatus.PENDING);
    }

    @Transactional
    public ConnectionEntity requestConnection(Long senderId, Long receiverId) {
        if(senderId.equals(receiverId)) throw new InvalidOperationException("You cannot connect with yourself");
        
        if(!userRepository.existsById(senderId)) throw new ResourceNotFoundException("Sender not found");
        if(!userRepository.existsById(receiverId)) throw new ResourceNotFoundException("Receiver not found");

        boolean connectionExists = connectionRepository.existsBySenderIdAndReceiverId(senderId, receiverId);
        if(connectionExists) {
            throw new ResourceExistsException("Connection request already exists");
        }

        ConnectionEntity connection = new ConnectionEntity(senderId, receiverId);
        return connectionRepository.save(connection);
    }

    // Accept pending request
    @Transactional
    public ConnectionEntity acceptConnection(Long connectionId, Long currentUserId) {
        ConnectionEntity connection = connectionRepository.findById(connectionId)
            .orElseThrow(() -> new ResourceNotFoundException("Connection request not found"));

        if(!connection.getReceiverId().equals(currentUserId)) throw new UnauthorizedOperationException("Only the receiver can respond to this request");

        connection.acceptConnection();
        return connectionRepository.save(connection);
    }

    // Reject pending request
    @Transactional
    public ConnectionEntity rejectConnection(Long connectionId, Long currentUserId) {
        ConnectionEntity connection = connectionRepository.findByIdAndStatus(connectionId, ConnectionStatus.PENDING)
            .orElseThrow(() -> new ResourceNotFoundException("Connection request not found"));

        if(!connection.getReceiverId().equals(currentUserId)) throw new UnauthorizedOperationException("Only the receiver can respond to this request");

        connection.rejectConnection();
        return connectionRepository.save(connection);
    }

    // Disconnect accepted connection
    @Transactional
    public void disconnectConnection(Long connectionId, Long currentUserId) {
        ConnectionEntity connection = connectionRepository.findById(connectionId)
            .orElseThrow(() -> new ResourceNotFoundException("Connection not found"));

        if(!connection.getReceiverId().equals(currentUserId) && !connection.getSenderId().equals(currentUserId)) {
            throw new UnauthorizedOperationException("You are not part of this connection");
        }
        if(connection.getStatus() != ConnectionStatus.ACCEPTED) throw new BusinessRuleException("Connection is not accepted");

        connectionRepository.delete(connection);
    }

    // TODO: 403 IF UNCOMPLETED PROFILE REQUESTS A CONNECTION
}