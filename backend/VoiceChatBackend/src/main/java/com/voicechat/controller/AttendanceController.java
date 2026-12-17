package com.voicechat.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.voicechat.model.Attendance;
import com.voicechat.service.AttendanceService;
import com.voicechat.service.RoomService;

@RestController
@RequestMapping("/api")
public class AttendanceController {

    private final AttendanceService attendanceService;

    private final RoomService roomService;

    public AttendanceController(AttendanceService attendanceService, RoomService roomService) {
        this.attendanceService = attendanceService;
        this.roomService = roomService;
    }

    @GetMapping("/rooms/{roomId}/attendance")
    public ResponseEntity<?> getRoomAttendance(@PathVariable("roomId") String roomId, Authentication auth) {
        if (!roomService.getRoom(roomId).getOwnerUsername().equals(auth.getName())) {
            return ResponseEntity.status(403).body(Map.of("error", "Brak uprawnień"));
        }
        List<Attendance> list = attendanceService.getAttendanceForRoom(roomId);
        return ResponseEntity.ok(list);
    }

    @PostMapping("/attendance/join")
    public ResponseEntity<?> join(@RequestBody Map<String, Object> body, Authentication auth) {
        String roomId    = (String) body.get("roomId");
        Long   channelId = body.get("channelId") != null
                ? Long.valueOf(body.get("channelId").toString()) : null;
        attendanceService.recordJoin(auth.getName(), roomId, channelId);
        return ResponseEntity.ok(Map.of("status", "ok"));
    }

    @PostMapping("/attendance/leave")
    public ResponseEntity<?> leave(@RequestBody Map<String, String> body, Authentication auth) {
        attendanceService.recordLeave(auth.getName(), body.get("roomId"));
        return ResponseEntity.ok(Map.of("status", "ok"));
    }
}
