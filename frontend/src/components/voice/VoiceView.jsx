import { useState } from 'react'
import { useWsStore } from '../../store/wsStore'
import { useRoomStore } from '../../store/roomStore'
import { useAuthStore } from '../../store/authStore'
import ParticipantCard from './ParticipantCard'
import VoiceControls from './VoiceControls'
import ScreenShareArea from './ScreenShareArea'
import Whiteboard from '../whiteboard/Whiteboard'

export default function VoiceView({ webRTC, ws, onLeave }) {
  const { participants, currentChannelId, isSharingScreen, screenStream } = useWsStore()
  const { selectedRoom, selectedChannel, channels } = useRoomStore()
  const { role } = useAuthStore()
  const [showWhiteboard, setShowWhiteboard] = useState(false)

  const isMobile = /Mobi/i.test(navigator.userAgent)
  const isExam = selectedRoom?.roomType === 'EXAM'

  // Find the voice channel name
  const voiceChannelName = channels.find((c) => c.id === currentChannelId)?.name
    || selectedChannel?.name
    || 'Kanał głosowy'

  // Find if any participant is sharing screen
  const sharingParticipant = participants.find((p) => p.isSharingScreen && !p.isSelf)
  const showRemoteScreen = !!sharingParticipant

  // Teacher can always share; students cannot share in EXAM rooms
  const canShare = !isMobile && (role === 'TEACHER' || !isExam)

  return (
    <div className="h-full min-h-0 flex flex-col bg-gray-900">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-800 border-b border-gray-700 flex-shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-white font-semibold">🔊 {voiceChannelName}</span>
          <span className="bg-primary text-white text-xs px-2 py-0.5 rounded-full font-semibold">LIVE</span>
          {isExam && (
            <span className="bg-yellow-600 text-white text-xs px-2 py-0.5 rounded-full font-semibold">EGZAMIN</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {canShare && (
            <button
              className="text-gray-300 hover:text-white transition-colors text-sm bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded-lg"
              onClick={() => isSharingScreen ? webRTC?.stopScreenShare() : webRTC?.startScreenShare()}
            >
              {isSharingScreen ? '⏹ Stop udostępniania' : '🖥 Udostępnij ekran'}
            </button>
          )}
          <button
            className="text-gray-300 hover:text-white transition-colors text-sm bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded-lg"
            onClick={() => setShowWhiteboard(true)}
          >
            🖊 Tablica
          </button>
        </div>
      </div>

      {/* Screen share area */}
      {(isSharingScreen || showRemoteScreen) && (
        <ScreenShareArea
          localStream={isSharingScreen ? screenStream : null}
          sharingParticipant={sharingParticipant}
        />
      )}

      {/* Participants grid */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4">
        <div
          className="grid gap-3"
          style={{
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
          }}
        >
          {participants.map((p) => (
            <ParticipantCard
              key={p.peerId}
              participant={p}
              webRTC={webRTC}
              isExam={isExam}
              myRole={role}
            />
          ))}
        </div>
      </div>

      {/* Controls */}
      <VoiceControls
        webRTC={webRTC}
        ws={ws}
        onLeave={onLeave}
        canShare={canShare}
      />

      {showWhiteboard && (
        <Whiteboard
          channelId={currentChannelId}
          ws={ws}
          onClose={() => setShowWhiteboard(false)}
        />
      )}
    </div>
  )
}
