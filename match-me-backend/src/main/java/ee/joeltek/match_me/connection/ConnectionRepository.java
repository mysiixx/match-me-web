package ee.joeltek.match_me.connection;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ConnectionRepository extends JpaRepository<ConnectionEntity, Long> {
    boolean existsBySenderIdAndReceiverId(Long senderId, Long receiverId);
    Optional<ConnectionEntity> findByIdAndStatus(Long id, ConnectionStatus status);
    List<ConnectionEntity> findAllByReceiverIdAndStatus(Long receiverId, ConnectionStatus status);

    @Query("""
       SELECT c FROM ConnectionEntity c
       WHERE c.status = :status
       AND (c.senderId = :userId OR c.receiverId = :userId)
    """)
    List<ConnectionEntity> findAllAcceptedForUser(
        @Param("status") ConnectionStatus status,
        @Param("userId") Long userId
    );

    boolean existsBySenderIdAndReceiverIdAndStatus(Long senderId, Long receiverId, ConnectionStatus status);
}