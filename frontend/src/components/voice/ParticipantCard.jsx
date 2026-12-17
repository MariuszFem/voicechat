import { useEffect, useRef, useState } from 'react'
import { useWsStore } from '../../store/wsStore'
import { useAuthStore } from '../../store/authStore'
import Avatar from '../common/Avatar'

export default function ParticipantCard({ participant, webRTC, isExam, myRole }) {
  const { localStream } = useWsStore()
  const myUsername = useAuthStore((s) => s.username)
  const videoRef = useRef(null)
  const audioRef = useRef(null)
  const [expanded, setExpanded] = useState(false)

  const isSelf = participant.isSelf || participant.peerId === myUsername
  const stream = isSelf ? localStream : participant.remoteStream
  const hasVideo = stream && stream.getVideoTracks().length > 0 && stream.getVideoTracks()[0].enabled

  useEffect(() => {
    const el = videoRef.current
    if (!el || !stream) return
    el.srcObject = stream
    el.play().catch(() => {})
  }, [stream, hasVideo])

  // Dźwięk gra zawsze, także gdy nie ma wideo (sam avatar)
  useEffect(() => {
    const el = audioRef.current
    if (!el || isSelf || !stream) return
    el.srcObject = stream
    // iOS Safari może zablokować dźwięk do pierwszego dotknięcia ekranu
    el.play().catch(() => {
      const retry = () => el.play().catch(() => {})
      document.addEventListener('pointerdown', retry, { once: true })
    })
  }, [stream, isSelf])

  return (
    <div
      className={`bg-gray-800 overflow-hidden ${
        expanded ? 'fixed inset-0 z-50 bg-black' : 'relative rounded-xl'
      } ${participant.isHandRaised ? 'hand-raised' : ''}`}
      style={expanded ? undefined : { aspectRatio: '16/9' }}
      onClick={() => hasVideo && setExpanded((v) => !v)}
    >
      {!isSelf && <audio ref={audioRef} autoPlay />}

      {/* Video (bez dźwięku - gra go element audio wyżej) */}
      {hasVideo ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`w-full h-full ${expanded ? 'object-contain' : 'object-cover'}`}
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
          {hasVideo && <span className="text-xs">📹</span>}
          {expanded && <span className="text-xs text-gray-300 ml-auto">dotknij, aby zamknąć</span>}
          {participant.isSharingScreen && (
            <span className="text-xs ml-auto">🖥</span>
          )}
        </div>
      </div>
    </div>
  )
}
