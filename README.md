# EduConnect — Voice Chat Platform

Engineering thesis project: Teams + Discord hybrid for university education with exam monitoring.

## Tech Stack

**Backend:** Spring Boot 3.2.5, Java 21, H2 database, WebSocket (STOMP), JWT auth  
**Frontend:** React 18, Vite, Tailwind CSS, Zustand, React Router

## Features

- **Lecture rooms** — teacher shares screen to everyone, full voice/video/chat
- **Exam rooms** — teacher monitors all student screens, students see only teacher
- **Text channels** — persistent chat with history
- **Direct messages** — private 1:1 chat
- **Whiteboard** — shared canvas synced via WebSocket
- **Attendance tracking** — join/leave timestamps per room
- **Hand raise** — students signal questions, visual pulse indicator
- **Mobile responsive** — full layout adapts to phone screens

## Project Structure

```
backend/VoiceChatBackend/     Spring Boot application
frontend/                      React + Vite app
data/                          H2 database file
```

## Running locally

### 1. Backend (Spring Boot)

Requires Java 21 and Maven (or use the Maven in `C:\tools\apache-maven-3.9.9\`):

```powershell
cd backend\VoiceChatBackend
mvn package -DskipTests
java -jar target\voicechat-backend-1.0.0.jar
```

Backend runs on **http://localhost:8080**

### 2. Frontend (React dev server)

Requires Node.js 24+ (confirmed installed):

```powershell
cd frontend
npm install       # first time only
npm run dev
```

Frontend dev server runs on **http://localhost:5173**  
API calls proxy to backend on port 8080 automatically.

### 3. Production build

Build the React app and embed it in Spring Boot (single JAR deployment):

```powershell
cd frontend
npm run build
```

Output goes to `backend/VoiceChatBackend/src/main/resources/static/`

Then rebuild the backend JAR:

```powershell
cd backend\VoiceChatBackend
mvn package -DskipTests
```

The resulting JAR at `target\voicechat-backend-1.0.0.jar` now contains the React app. Run it and access everything at **http://localhost:8080**

## Configuration (environment variables)

Set these in the same terminal before starting the backend:

```powershell
$env:TEACHER_CODE = "your-teacher-code"   # required to register a TEACHER account
$env:JWT_SECRET = "at-least-32-random-characters-here"   # optional; random if unset
```

## Running through ngrok (for remote access)

1. Start the backend on port 8080 (see above)
2. In a new terminal:
   ```
   ngrok http 8080
   ```
3. Share the `https://abc123.ngrok-free.app` URL — works from anywhere

**Important:** WebSocket connections, WebRTC signaling, and all API calls use relative URLs, so ngrok tunneling works without code changes.

## Default accounts

None exist on first run. Register via the UI:
- **TEACHER** — can create rooms (lecture/exam), add channels, monitor screens, mute/kick
- **STUDENT** — can join rooms, cannot create exam rooms

## Database

H2 file database at `data/voicechatdb.mv.db`  
Console available at http://localhost:8080/h2-console  
JDBC URL: `jdbc:h2:file:./data/voicechatdb`, username: `sa`, no password

## API Endpoints

All routes require `Authorization: Bearer <jwt_token>` except `/api/auth/*`

| Method | Path | Body | Returns |
|--------|------|------|---------|
| POST | `/api/auth/register` | `{username, password, role}` | `{token, username, role}` |
| POST | `/api/auth/login` | `{username, password}` | `{token, username, role}` |
| GET | `/api/rooms` | - | List of rooms |
| POST | `/api/rooms` | `{name, description, roomType}` | Created room |
| DELETE | `/api/rooms/:roomId` | - | Status |
| GET | `/api/rooms/:roomId/channels` | - | List of channels |
| POST | `/api/rooms/:roomId/channels` | `{name, type}` | Created channel |
| GET | `/api/channels/:channelId/messages` | - | Last 100 messages |
| GET | `/api/users/all` | - | List of users |
| PUT | `/api/users/me/password` | `{oldPassword, newPassword}` | Status |
| POST | `/api/attendance/join` | `{roomId, channelId}` | - |
| POST | `/api/attendance/leave` | `{roomId}` | - |
| GET | `/api/rooms/:roomId/attendance` | - | Attendance list |
| GET | `/api/dm/:otherUser/history` | - | DM history |

## WebSocket

Connect to `/ws` with header `Authorization: Bearer <token>`

**Topics (subscribe):**
- `/topic/room/:channelId` — chat messages
- `/topic/voice/:channelId` — WebRTC signaling
- `/topic/dm/:username` — private messages

**Destinations (send via `/app/...`):**
- `/app/room/:channelId/chat` — send chat message
- `/app/signal/:channelId` — send WebRTC signal
- `/app/dm` — send DM

## WebRTC

**Screen share optimization:**
- Max bitrate: 2.5 Mbps
- Max framerate: 15 fps
- Max resolution: 1920x1080

**TURN servers** (public relays for NAT traversal):
- `turn:openrelay.metered.ca:80`
- `turn:openrelay.metered.ca:443`
- `turn:openrelay.metered.ca:443?transport=tcp`

## Exam room behavior

When a room has `roomType: "EXAM"`:
- Only the room owner (always a TEACHER) can share their screen
- Students cannot share their screens
- Teacher receives screen-share streams from all students (future feature — requires student-side screen capture auto-start)
- Students only see the teacher's screen, never other students'

This is enforced client-side in `useWebRTC.js`. Full server-side enforcement requires additional signaling auth (future work).

## Known issues

- Mobile browsers (Safari, Chrome on iOS/Android) do not support `getDisplayMedia` — screen share button is hidden on mobile
- ICE failures auto-restart but may cause brief audio/video drops — TURN servers mitigate this for most NAT configurations

## Development notes

- Vite dev server proxies API/WebSocket to avoid CORS issues
- Tailwind purges unused CSS in production — keep class names literal (no string interpolation)
- Zustand stores persist auth to localStorage, everything else is in-memory
- WebRTC mesh topology: every peer connects to every other peer (scales to ~8-10 participants; for larger rooms, consider a media server like Janus or mediasoup)

## Future enhancements

- **AI note generation** — Gemini API integration: summarize text channel history, generate flashcards
- **File attachments** — drag-and-drop upload in chat, server-side storage
- **Online presence** — green dot when user WebSocket is connected
- **Room invite links** — shareable join URLs
- **Message reactions** — emoji reactions to chat messages
- **Recording** — server-side recording of voice sessions (requires media server)
- **Student screen capture auto-start** — in exam rooms, students automatically share screen when joining (requires explicit user consent per browser security policy)

---

Built 2024-2026 for engineering thesis at [University Name].
