package ee.joeltek.match_me.websocket.event;

public record TypingStoppedEvent(
    Long chatId,
    Long userId
) {}
