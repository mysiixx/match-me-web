package ee.joeltek.match_me.config;


import ee.joeltek.match_me.chat.ChatAccessService;
import ee.joeltek.match_me.chat.ChatService;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessageDeliveryException;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;

import java.security.Principal;
import java.util.Optional;

import static java.lang.Long.parseLong;

@Component
@RequiredArgsConstructor
public class WebSocketAuthChannelInterceptor implements ChannelInterceptor {
    private final JwtDecoder jwtDecoder;
    private final ChatAccessService chatAccessService;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);

        if (StompCommand.CONNECT.equals(accessor.getCommand())) {
            String authHeader = accessor.getFirstNativeHeader("Authorization");
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String token = authHeader.substring(7);
                try {
                    Jwt jwt = jwtDecoder.decode(token);
                    JwtAuthenticationToken auth = new JwtAuthenticationToken(jwt);
                    accessor.setUser(auth);
                } catch (Exception e) {
                    throw new MessageDeliveryException("Invalid JWT");
                }
            } else {
                throw new MessageDeliveryException("Missing JWT");
            }
        }

        if (StompCommand.SUBSCRIBE.equals(accessor.getCommand()) || StompCommand.SEND.equals(accessor.getCommand())) {
            Principal principal = accessor.getUser();
            String destination = accessor.getDestination();

            if (principal instanceof JwtAuthenticationToken auth && destination != null) {
                Long userId = Long.valueOf(auth.getToken().getSubject());
                Optional<Long> chatId = extractChatId(destination);
                if (chatId.isPresent()){
                    boolean allowed = chatAccessService.isParticipant(chatId.get(), userId);
                    if (!allowed) throw new MessageDeliveryException("Not allowed to access this chat");
                }
            }
        }
        return message;
    }

    private Optional<Long> extractChatId(String destination) {
        String[] parts = destination.split("/");
        if (parts.length <= 4 || !parts[2].equals("chats")) return Optional.empty();

        return Optional.of(parseLong(parts[3]));
    }
}
