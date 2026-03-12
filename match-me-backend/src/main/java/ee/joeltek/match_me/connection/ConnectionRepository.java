package ee.joeltek.match_me.connection;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ConnectionRepository extends JpaRepository<ConnectionEntity, Long> {
    boolean existsBySenderIdAndReceiverId(Long senderId, Long receiverId);
    Optional<ConnectionEntity> findByIdAndStatus(Long id, ConnectionStatus status);
    List<ConnectionEntity> findAllByReceiverIdAndStatus(Long receiverId, ConnectionStatus status);
}