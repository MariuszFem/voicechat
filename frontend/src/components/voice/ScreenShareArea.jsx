import { useEffect, useRef, useState } from 'react'

export default function ScreenShareArea({ localStream, sharingParticipant }) {
  const videoRef = useRef(null)
  const [expanded, setExpanded] = useState(false)

  const stream = localStream || sharingParticipant?.screenStream
  const name = localStream ? 'Twój ekran' : sharingParticipant?.username

  useEffect(() => {
    const el = videoRef.current
    if (!el || !stream) return
    el.srcObject = stream
    el.play().catch(() => {})
  }, [stream])

  // Esc zamyka powiększenie
  useEffect(() => {
    if (!expanded) return
    const onKey = (e) => { if (e.key === 'Escape') setExpanded(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [expanded])

  return (
    <div
      className={expanded
        ? 'fixed inset-0 z-50 bg-black'
        : 'bg-black border-b border-gray-700 relative flex-shrink-0'}
      style={expanded ? undefined : { height: '40vh', minHeight: '200px', maxHeight: '420px' }}
    >
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        onClick={() => setExpanded((v) => !v)}
        className="w-full h-full object-contain cursor-pointer"
      />
      {!stream && (
        <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm pointer-events-none">
          Łączenie z ekranem...
        </div>
      )}
      <div className="absolute bottom-2 left-2 bg-black bg-opacity-70 text-white text-sm px-2 py-1 rounded">
        🖥 Ekran: {name}
      </div>
      <button
        onClick={() => setExpanded((v) => !v)}
        className="absolute top-2 right-2 bg-black bg-opacity-70 text-white text-sm px-3 py-1.5 rounded-lg"
        style={expanded ? { top: 'max(8px, env(safe-area-inset-top))' } : undefined}
      >
        {expanded ? '✕ Zamknij' : '⤢ Powiększ'}
      </button>
    </div>
  )
}
