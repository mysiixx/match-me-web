package ee.joeltek.match_me.websocket;

import java.time.Instant;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import ee.joeltek.match_me.chat.MessageDto;
import ee.joeltek.match_me.websocket.event.ChatUpdatedEvent;
import ee.joeltek.match_me.websocket.event.MessageReadEvent;
import ee.joeltek.match_me.websocket.event.MessageSentEvent;
import ee.joeltek.match_me.websocket.event.TypingStartedEvent;
import ee.joeltek.match_me.websocket.event.TypingStoppedEvent;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ChatWebSocketService {
    private final SimpMessagingTemplate messagingTemplate;

    public void sendMessageSent(Long chatId, MessageDto message) {
        messagingTemplate.convertAndSend(
            "/topic/chats/" + chatId + "/message.sent",
            new MessageSentEvent(chatId, message)
        );
    }

    public void sendMessageRead(Long chatId, Long messageId, Instant readAt) {
        messagingTemplate.convertAndSend(
            "/topic/chats/" + chatId + "/message.read",
            new MessageReadEvent(chatId, messageId, readAt)
        );
    }

    public void sendChatUpdated(Long chatId, Instant lastMessageAt, long unreadCount) {
        messagingTemplate.convertAndSend(
            "/topic/chats/" + chatId + "/chat.updated",
            new ChatUpdatedEvent(chatId, lastMessageAt, unreadCount)
        );
    }

    public void sendTypingStarted(Long chatId, Long userId) {
        messagingTemplate.convertAndSend(
            "/topic/chats/" + chatId + "/typing.started",
            new TypingStartedEvent(chatId, userId)
        );
    }

    public void sendTypingStopped(Long chatId, Long userId) {
        messagingTemplate.convertAndSend(
            "/topic/chats/" + chatId + "/typing.stopped",
            new TypingStoppedEvent(chatId, userId)
        );
    }
}