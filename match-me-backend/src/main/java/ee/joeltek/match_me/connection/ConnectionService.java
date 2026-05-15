package ee.joeltek.match_me.connection;

import java.util.List;

import ee.joeltek.match_me.chat.Chat;
import ee.joeltek.match_me.chat.ChatRepository;
import ee.joeltek.match_me.chat.ChatService;
import ee.joeltek.match_me.profile.ProfileImageResolver;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ee.joeltek.match_me.common.BusinessRuleException;
import ee.joeltek.match_me.common.InvalidOperationException;
import ee.joeltek.match_me.common.ResourceExistsException;
import ee.joeltek.match_me.common.ResourceNotFoundException;
import ee.joeltek.match_me.common.UnauthorizedOperationException;
import ee.joeltek.match_me.profile.UserProfile;
import ee.joeltek.match_me.profile.UserProfileRepository;
import ee.joeltek.match_me.recommendation.RecommendationRepository;
import ee.joeltek.match_me.user.UserRepository;
import ee.joeltek.match_me.connection.dto.UserSummaryDto;
import ee.joeltek.match_me.connection.dto.ConnectionWithUserResponse;

import java.util.Optional;
import java.util.stream.Collectors;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;


@Service
@Slf4j
@RequiredArgsConstructor
public class ConnectionService {
    private final RecommendationRepository recommendationRepository;
    private final ConnectionRepository connectionRepository;
    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final ChatService chatService;
    private final ProfileImageResolver profileImageResolver;

    public List<ConnectionEntity> getAllAccepted(Long userId) {
        return connectionRepository.findAllAcceptedForUser(ConnectionStatus.ACCEPTED, userId);
    }

    public List<ConnectionEntity> getAllPendingRequests(Long receiverId) {
        return connectionRepository.findAllByReceiverIdAndStatus(receiverId, ConnectionStatus.PENDING);
    }

    public List<ConnectionEntity> getAllSentRequests(Long senderId) {
        return connectionRepository.findAllBySenderIdAndStatus(senderId, ConnectionStatus.PENDING);
    }

    public List<ConnectionWithUserResponse> getAcceptedConnectionsWithProfiles(Long currentUserId) {
        List<ConnectionEntity> connections = connectionRepository.findAllAcceptedForUser(ConnectionStatus.ACCEPTED, currentUserId);

        // Find the IDs of everyone the current user is connected to
        List<Long> otherUserIds = connections.stream()
                .map(c -> c.getSenderId().equals(currentUserId) ? c.getReceiverId() : c.getSenderId())
                .toList();

        return mapConnectionsToUsers(connections, currentUserId, otherUserIds);
    }

    public List<ConnectionWithUserResponse> getIncomingRequestsWithProfiles(Long currentUserId) {
        List<ConnectionEntity> connections = connectionRepository.findAllByReceiverIdAndStatus(currentUserId, ConnectionStatus.PENDING);
        List<Long> senderIds = connections.stream().map(ConnectionEntity::getSenderId).toList();

        return mapConnectionsToUsers(connections, currentUserId, senderIds);
    }

    public List<ConnectionWithUserResponse> getSentRequestsWithProfiles(Long currentUserId) {
        List<ConnectionEntity> connections = connectionRepository.findAllBySenderIdAndStatus(currentUserId, ConnectionStatus.PENDING);
        List<Long> receiverIds = connections.stream().map(ConnectionEntity::getReceiverId).toList();

        return mapConnectionsToUsers(connections, currentUserId, receiverIds);
    }

    // --- Helper Method to Bulk Fetch Profiles ---
    private List<ConnectionWithUserResponse> mapConnectionsToUsers(List<ConnectionEntity> connections, Long currentUserId, List<Long> targetUserIds) {
        if (targetUserIds.isEmpty()) return List.of();

        Map<Long, UserProfile> profileMap = profileRepository.findAllById(targetUserIds).stream()
                .collect(Collectors.toMap(UserProfile::getUserId, p -> p));

        return connections.stream().map(c -> {
            Long otherUserId = c.getSenderId().equals(currentUserId) ? c.getReceiverId() : c.getSenderId();
            UserProfile profile = profileMap.get(otherUserId);
            String profilePictureUrl = profileImageResolver.resolveProfileImageUrl(profile);
            return new ConnectionWithUserResponse(c, new UserSummaryDto(profile, profilePictureUrl));
        }).toList();
    }

    @Transactional
    public ConnectionEntity requestConnection(Long senderId, Long receiverId) {
        if (!userRepository.existsById(senderId)) throw new ResourceNotFoundException("Sender not found");
        if (!userRepository.existsById(receiverId)) throw new ResourceNotFoundException("Receiver not found");

        UserProfile sProfile = profileRepository.findById(senderId)
                .orElseThrow(() -> new ResourceNotFoundException("Sender profile not found"));
        if (!isCompleteProfile(sProfile))
            throw new BusinessRuleException(HttpStatus.FORBIDDEN, "Sender profile must be complete");

        UserProfile rProfile = profileRepository.findById(receiverId)
                .orElseThrow(() -> new ResourceNotFoundException("Receiver profile not found"));
        if (!isCompleteProfile(rProfile))
            throw new BusinessRuleException(HttpStatus.FORBIDDEN, "Receiver profile must be complete");

        if(senderId.equals(receiverId)) throw new InvalidOperationException("You cannot connect with yourself");        
        
        // Check both ways if a connection request already exists
        boolean connectionExists = connectionRepository.existsBySenderIdAndReceiverId(senderId, receiverId)
            || connectionRepository.existsBySenderIdAndReceiverId(receiverId, senderId);
        if(connectionExists) {
            throw new ResourceExistsException("Connection request already exists");
        }

        // Check both ways if a user is recommended
        boolean isRecommended = recommendationRepository.existsByOwnerUserIdAndRecommendedUserId(senderId, receiverId)
            || recommendationRepository.existsByOwnerUserIdAndRecommendedUserId(receiverId, senderId);
        if(!isRecommended) {
            throw new BusinessRuleException(HttpStatus.FORBIDDEN, "You can only connect with recommended users");
        }

        ConnectionEntity saved = connectionRepository.save(new ConnectionEntity(senderId, receiverId));

        // Clean up recommendations in both directions
        recommendationRepository.deleteByOwnerUserIdAndRecommendedUserId(senderId, receiverId);
        recommendationRepository.deleteByOwnerUserIdAndRecommendedUserId(receiverId, senderId);
        
        return saved;
    }

    // Accept pending request and create chat between users
    @Transactional
    public ConnectionEntity acceptConnection(Long connectionId, Long currentUserId) {
        ConnectionEntity connection = connectionRepository.findById(connectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Connection request not found"));

        if (!connection.getReceiverId().equals(currentUserId))
            throw new UnauthorizedOperationException("Only the receiver can respond to this request");

        connection.acceptConnection();
        ConnectionEntity savedConnection = connectionRepository.save(connection);

        chatService.createChat(currentUserId, connection.getSenderId());

        return savedConnection;
    }

    // Reject pending request
    @Transactional
    public ConnectionEntity rejectConnection(Long connectionId, Long currentUserId) {
        ConnectionEntity connection = connectionRepository.findByIdAndStatus(connectionId, ConnectionStatus.PENDING)
                .orElseThrow(() -> new ResourceNotFoundException("Connection request not found"));

        if (!connection.getReceiverId().equals(currentUserId))
            throw new UnauthorizedOperationException("Only the receiver can respond to this request");

        connection.rejectConnection();
        return connectionRepository.save(connection);
    }

    // Disconnect accepted connection by changing status to REJECTED /maybe change in the future
    @Transactional
    public void disconnectConnection(Long connectionId, Long currentUserId) {
        ConnectionEntity connection = connectionRepository.findById(connectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Connection not found"));

        if (!connection.getReceiverId().equals(currentUserId) && !connection.getSenderId().equals(currentUserId)) {
            throw new UnauthorizedOperationException("You are not part of this connection");
        }

        if (connection.getStatus() == ConnectionStatus.REJECTED) {
            throw new BusinessRuleException("This connection has already been cancelled or rejected.");
        }

        connection.rejectConnection();
    }

    private boolean isCompleteProfile(UserProfile profile) {
        return profile.getDisplayName() != null
                && profile.getFirstName() != null
                && profile.getLastName() != null
                && profile.getAboutMe() != null
                && profile.getArchetype() != null
                && profile.getBirthDate() != null
                && profile.getCity() != null;
    }

    public boolean hasOutstandingConnectionRequest(Long requesterUserId, Long targetUserId) {
        return connectionRepository.existsBySenderIdAndReceiverIdAndStatus(requesterUserId, targetUserId, ConnectionStatus.PENDING) || connectionRepository.existsBySenderIdAndReceiverIdAndStatus(targetUserId, requesterUserId, ConnectionStatus.PENDING);
    }

    public boolean isConnected(Long requesterUserId, Long targetUserId) {
        return connectionRepository.existsBySenderIdAndReceiverIdAndStatus(requesterUserId, targetUserId, ConnectionStatus.ACCEPTED) || connectionRepository.existsBySenderIdAndReceiverIdAndStatus(targetUserId, requesterUserId, ConnectionStatus.ACCEPTED);
    }

    public List<Long> getUsersWithPendingOrAcceptedConnection(Long userId) {
        List<ConnectionStatus> statusesToConsider = List.of(
                ConnectionStatus.ACCEPTED,
                ConnectionStatus.PENDING
        );
        return connectionRepository.findConnectedAndPendingUserIdsByUserId(userId, statusesToConsider);
    }
}