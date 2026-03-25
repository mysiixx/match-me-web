package ee.joeltek.match_me.websocket;

import java.security.Principal;

import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Controller;

import lombok.RequiredArgsConstructor;

@Controller
@RequiredArgsConstructor
public class ChatWebSocketController {
    private final ChatWebSocketService webSocketService;


    @MessageMapping("/chats/{chatId}/typing.started")
    public void typingStarted(@DestinationVariable Long chatId, Principal principal) {
        Long userId = extractUserId(principal);
        webSocketService.sendTypingStarted(chatId, userId);
    }

    @MessageMapping("/chats/{chatId}/typing.stopped")
    public void typingStopped(@DestinationVariable Long chatId, Principal principal) {
        Long userId = extractUserId(principal);
        webSocketService.sendTypingStopped(chatId, userId);
    }

    private Long extractUserId(Principal principal) {
        JwtAuthenticationToken token = (JwtAuthenticationToken) principal;
        // return Long.valueOf(token.getToken().getSubject());
        return Long.valueOf(3);
    }
}
