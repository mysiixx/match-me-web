package ee.joeltek.match_me.websocket.event;

public record TypingStartedEvent(
    Long chatId,
    Long userId
) {}
