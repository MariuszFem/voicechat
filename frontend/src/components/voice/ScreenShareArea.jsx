import { useEffect, useRef } from 'react'

export default function ScreenShareArea({ localStream, sharingParticipant }) {
  const videoRef = useRef(null)

  const stream = localStream || sharingParticipant?.remoteStream
  const name = localStream ? 'Twój ekran' : sharingParticipant?.username

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream
    }
  }, [stream])

  return (
    <div className="bg-black border-b border-gray-700 relative" style={{ height: '300px' }}>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        className="w-full h-full object-contain"
      />
      <div className="absolute bottom-2 left-2 bg-black bg-opacity-70 text-white text-sm px-2 py-1 rounded">
        🖥 {name}
      </div>
    </div>
  )
}
