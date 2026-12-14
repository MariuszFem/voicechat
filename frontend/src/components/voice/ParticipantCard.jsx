import { useEffect, useRef } from 'react'
import { useWsStore } from '../../store/wsStore'
import { useAuthStore } from '../../store/authStore'
import Avatar from '../common/Avatar'

export default function ParticipantCard({ participant, webRTC, isExam, myRole }) {
  const { localStream } = useWsStore()
  const myUsername = useAuthStore((s) => s.username)
  const videoRef = useRef(null)

  const isSelf = participant.isSelf || participant.peerId === myUsername
  const stream = isSelf ? localStream : participant.remoteStream
  const hasVideo = stream && stream.getVideoTracks().length > 0 && stream.getVideoTracks()[0].enabled

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream
    }
  }, [stream])

  return (
    <div
      className={`relative bg-gray-800 rounded-xl overflow-hidden ${
        participant.isHandRaised ? 'hand-raised' : ''
      }`}
      style={{ aspectRatio: '16/9' }}
    >
      {/* Video */}
      {hasVideo ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isSelf}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gray-700">
          <Avatar name={participant.username} size="lg" />
        </div>
      )}

      {/* Top-left mic status */}
      <div className="absolute top-2 left-2">
        {participant.isMuted ? (
          <span className="bg-black bg-opacity-60 text-white text-xs px-1.5 py-0.5 rounded">🔇</span>
        ) : (
          <span className="bg-black bg-opacity-60 text-green-400 text-xs px-1.5 py-0.5 rounded">🎤</span>
        )}
      </div>

      {/* Hand raised indicator */}
      {participant.isHandRaised && (
        <div className="absolute top-2 right-2">
          <span className="bg-gold text-white text-xs px-1.5 py-0.5 rounded-full font-bold animate-bounce">✋</span>
        </div>
      )}

      {/* Name bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent px-2 py-1.5">
        <div className="flex items-center gap-1">
          <span className="text-white text-xs font-medium truncate">
            {participant.username}
            {isSelf && <span className="text-gray-400"> (Ty)</span>}
          </span>
          {participant.role === 'TEACHER' && (
            <span className="text-xs">👨‍🏫</span>
          )}
          {participant.isSharingScreen && (
            <span className="text-xs ml-auto">🖥</span>
          )}
        </div>
      </div>
    </div>
  )
}
