package ee.joeltek.match_me.connection;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ConnectionRepository extends JpaRepository<ConnectionEntity, Long> {
    boolean existsBySenderIdAndReceiverId(Long senderId, Long receiverId);
    Optional<ConnectionEntity> findByIdAndStatus(Long id, ConnectionStatus status);
    // Optional<ConnectionEntity> findByUser1IdAndUser2Id(Long user1Id, Long user2Id);
}