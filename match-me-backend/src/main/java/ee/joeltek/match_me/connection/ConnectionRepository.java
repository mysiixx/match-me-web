package ee.joeltek.match_me.connection;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ConnectionRepository extends JpaRepository<ConnectionEntity, Long> {
    boolean existsByUser1IdAndUser2Id(Long user1Id, Long user2Id);
}