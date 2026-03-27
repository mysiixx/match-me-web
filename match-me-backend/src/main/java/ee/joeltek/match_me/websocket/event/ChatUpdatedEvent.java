package ee.joeltek.match_me.websocket.event;

import java.time.Instant;

public record ChatUpdatedEvent(
    Long chatId,
    Instant lastMessageAt,
    long unreadCount
) {}
