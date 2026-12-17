package com.voicechat.handler;

import java.security.Principal;
import java.util.Map;

import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import com.voicechat.service.AttendanceService;

@Component
public class WebSocketDisconnectHandler {

    private final SimpMessagingTemplate messagingTemplate;

    private final AttendanceService attendanceService;

    public WebSocketDisconnectHandler(SimpMessagingTemplate messagingTemplate,
                                      AttendanceService attendanceService) {
        this.messagingTemplate = messagingTemplate;
        this.attendanceService = attendanceService;
    }

    @EventListener
    public void handleDisconnect(SessionDisconnectEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        Principal user = accessor.getUser();

        if (user == null) return;

        Map<String, Object> sessionAttrs = accessor.getSessionAttributes();
        if (sessionAttrs == null) return;

        String channelId = (String) sessionAttrs.get("channelId");

        if (channelId != null) {
            messagingTemplate.convertAndSend(
                "/topic/signal/" + channelId,
                Map.of("type", "leave", "from", user.getName())
            );
            try {
                attendanceService.recordLeaveFromChannel(user.getName(), Long.valueOf(channelId));
            } catch (NumberFormatException ignored) {
                // nieprawidłowy identyfikator kanału
            }
        }
    }
}
