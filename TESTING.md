# Testing Guide — EduConnect

Quick testing checklist to verify everything works.

## Setup

**Currently running:**
- Backend: http://localhost:8080 (terminal ID 3)
- Frontend: http://localhost:5173 (terminal ID 1)

**Test user created:**
- Username: `testteacher`
- Password: `pass123`
- Role: TEACHER

## Quick Test Flow

### 1. Registration & Login
1. Open http://localhost:5173
2. Click "Rejestracja" tab
3. Create a student account: username `student1`, password `test123`, role 🎒 Student
4. Should redirect to main app immediately (auto-login after registration)
5. Logout (door icon 🚪 bottom-left)
6. Login as `testteacher` / `pass123`

### 2. Create a Room
1. As `testteacher`, click the green "+" button in the left sidebar
2. Create room:
   - Name: "Matematyka"
   - Description: "Test wykład"
   - Type: 📚 Wykład (LECTURE)
3. Room should appear in sidebar with icon (defaults to 📚)
4. Click the room icon to select it

### 3. Create Channels
1. With room selected, click the "+" next to "KANAŁY TEKSTOWE" in the left panel
2. Create text channel: name "ogólny", type Tekstowy (#)
3. Click the "+" next to "KANAŁY GŁOSOWE"
4. Create voice channel: name "wykład", type Głosowy (🔊)

### 4. Test Text Channel
1. Click the text channel "ogólny"
2. Main panel shows chat interface with # icon
3. Type a message, hit Enter
4. Message appears with timestamp
5. Open another browser window/incognito, login as `student1`
6. Navigate to the same room + text channel
7. Send a message from each user — both should see messages in real-time

### 5. Test Voice Channel
1. As `testteacher`, click the voice channel "wykład"
2. Browser asks for microphone permission — grant it
3. Main panel changes to voice view:
   - Black background, participant grid
   - Red LIVE pill top-left
   - Your video card appears (avatar if no camera)
   - Controls at bottom: 🎤 🎷 ✋ 🖥 📵
4. Click mic button (🎤) to mute/unmute — icon changes to 🔇 when muted
5. Click hand button (✋) — your card gets gold pulse border, hand icon appears
6. Have `student1` join the same voice channel from the other browser
7. Both participants should see each other in the grid
8. Test muting from one side — the other sees 🔇 icon appear

### 6. Test Screen Share
1. As `testteacher` in voice channel, click "🖥 Udostępnij ekran"
2. Browser asks to select a screen/window — choose any window
3. Screen Share area appears below the header showing your screen
4. `student1` should see the same screen in their interface
5. Click "⏹ Stop udostępniania" to stop

**Screen share quality:** Capped at 2.5 Mbps + 15 FPS — should be smooth over ngrok, not laggy like before.

### 7. Test Exam Room
1. As `testteacher`, create another room:
   - Name: "Egzamin końcowy"
   - Type: 📝 Egzamin (EXAM)
2. Room appears with 📝 icon
3. Create a voice channel in this room
4. Join as `student1`
5. **Student should NOT see the screen share button** (blocked in EXAM rooms)
6. As `testteacher`, start screen share — it works
7. `student1` sees teacher's screen, but cannot share their own

### 8. Test Whiteboard
1. In any voice channel, click "🖊 Tablica" button
2. Full-screen whiteboard overlay appears
3. Draw something with the pen (default black)
4. Change color (picker or preset colors)
5. Use eraser 🧹
6. Have the other user join — they should see your drawing appear in real-time
7. Both users can draw simultaneously
8. Click "🗑️ Wyczyść" to clear the canvas (clears for everyone)
9. Close whiteboard with ✕ button

### 9. Test Direct Messages (DM)
1. Click "Wiadomości" tab in the right panel
2. Search bar + list of users appears
3. Click on `student1` (or any other user)
4. DM conversation opens
5. Send a message
6. The other user switches to Wiadomości tab, sees unread badge (red circle with count)
7. Click the conversation — badge clears
8. Reply — both users see messages instantly
9. Click ← back to user list

### 10. Test Attendance (Teacher only)
1. As `testteacher`, while in a room, click "📋 Lista" in the right panel (Uczestnicy tab)
2. Modal shows attendance list:
   - Username
   - Dołączył (join timestamp)
   - Opuścił (leave timestamp or "Obecny")
3. Users who joined and left voice/text channels are logged
4. Close modal

### 11. Test Settings & Password Change
1. Click ⚙️ icon bottom-left (user panel)
2. Settings modal opens with two tabs: Profil and Hasło
3. Enter old password / new password
4. Click "Zmień hasło"
5. Success message appears
6. Logout and login with new password to verify

### 12. Test Mobile Layout
1. Open Chrome DevTools (F12)
2. Click device toolbar icon (Ctrl+Shift+M)
3. Select iPhone 12 Pro or similar
4. Page should show bottom tab navigation:
   - 🏫 Pokoje
   - # Kanały
   - 💬 Chat
   - 👥 Osoby
5. Tap each tab — layout changes to show that view full-screen
6. Voice view: screen share button is **hidden** on mobile (not supported)
7. All controls should be thumb-friendly

## Testing with ngrok

1. Keep backend running on port 8080
2. In a new terminal:
   ```
   ngrok http 8080
   ```
3. Copy the `https://abc123.ngrok-free.app` URL
4. Open it in a browser — ngrok shows an interstitial "Visit site" button (free tier)
5. Click through — the React dev frontend served by the backend loads
6. Login, test everything — should work identically
7. Share the ngrok URL with another person on a different network
8. Both join the same voice channel — WebRTC + TURN relays handle NAT traversal

**Note:** For production, run `npm run build` in the frontend folder first. That embeds the React app into the backend JAR, so ngrok serves the full app from one port.

## Known Issues to Ignore

- The first WebSocket connect after backend restart may take 2-3 seconds (H2 schema creation)
- Chrome on macOS may show a "mic not found" error if system permissions aren't granted (System Preferences > Security & Privacy > Microphone > check Chrome)
- Safari requires HTTPS for `getUserMedia` — works fine through ngrok, may fail on localhost:5173
- Mobile browsers don't support `getDisplayMedia` — screen share button is intentionally hidden

## Success Criteria

✅ Users can register, login, logout
✅ Rooms persist (H2 file database)
✅ Channels can be text or voice
✅ Text chat works real-time, with history
✅ Voice channels: audio + video works between peers
✅ Mute, camera, hand raise all visible to others
✅ Screen share works (teacher in lecture rooms, teacher-only in exam rooms)
✅ Screen share is smooth (15fps, 2.5 Mbps cap)
✅ Whiteboard syncs drawing between users
✅ DMs work, with unread badges
✅ Attendance tracking logs join/leave times
✅ Mobile layout is fully responsive
✅ Everything works through ngrok without code changes

## Debugging Tips

**WebSocket not connecting:**
- Check backend logs: `Get-Content "$env:TEMP\voicechat-out.log" -Wait`
- Look for "Started VoicechatBackendApplication" — if missing, backend crashed

**WebRTC peers not connecting:**
- Open browser console (F12), look for `ICE [peer]: failed`
- If all ICE states are `failed`, the TURN servers may be down (rare)
- Restart both browsers — clears stale peer connections

**Screen share laggy:**
- Check if `applyBitrateConstraint` is called in `useWebRTC.js` — it caps at 2.5 Mbps
- Reduce `maxFramerate` from 15 to 10 if still laggy

**Vite not reloading:**
- Check terminal 1 output — if frozen, restart: `Ctrl+C` then `npm run dev`

**Backend 401 errors:**
- JWT expired (24h lifetime) — logout and login again
- Or token is malformed — clear localStorage: open Console, run `localStorage.clear()`

---

**Everything working?** You're ready to move forward with AI integration or other thesis features.
