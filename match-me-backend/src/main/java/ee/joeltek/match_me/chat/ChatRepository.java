package ee.joeltek.match_me.chat;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChatRepository extends JpaRepository<Chat, Long> {

    @Query("SELECT c FROM Chat c WHERE c.connection.senderId = :userId OR c.connection.receiverId = :userId ORDER BY c.lastMessageAt DESC")
    List<Chat> findAllChatsForUser(@Param("userId") Long userId);

    @Query("""
                select count(c) > 0
                from Chat c
                where c.id = :chatId
                  and (c.connection.senderId = :userId or c.connection.receiverId = :userId)
            """)
    boolean existsParticipant(Long chatId, Long userId);

    Optional<Chat> findByConnectionId(Long connectionId);

    boolean existsByConnectionId(Long connectionId);
}