import { useWsStore } from '../../store/wsStore'

export default function VoiceControls({ webRTC, onLeave, canShare }) {
  const { isMuted, isCamOff, isSharingScreen, isHandRaised } = useWsStore()

  const btn = (onClick, active, activeClass, icon, title) => (
    <button
      onClick={onClick}
      title={title}
      className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl transition-all touch-manipulation select-none
        ${active ? activeClass : 'bg-white/10 hover:bg-white/20 text-white'}`}
    >
      {icon}
    </button>
  )

  return (
    <div className="bg-gray-900 border-t border-white/10 px-4 py-3 flex items-center justify-center gap-4 flex-shrink-0"
         style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>

      {btn(() => webRTC?.toggleMute(),   isMuted,        'bg-red-600 text-white', isMuted  ? '🔇' : '🎤',  isMuted ? 'Włącz mikrofon' : 'Wycisz')}
      {btn(() => webRTC?.toggleCamera(), !isCamOff,      'bg-blue-600 text-white', isCamOff ? '📷' : '📹', isCamOff ? 'Włącz kamerę' : 'Wyłącz kamerę')}
      {btn(() => webRTC?.toggleHand(),   isHandRaised,   'bg-yellow-500 text-white', '✋',                   isHandRaised ? 'Opuść rękę' : 'Podnieś rękę')}

      {canShare && btn(
        () => isSharingScreen ? webRTC?.stopScreenShare() : webRTC?.startScreenShare(),
        isSharingScreen, 'bg-primary text-white', '🖥', isSharingScreen ? 'Stop udostępniania' : 'Udostępnij ekran'
      )}

      {/* Leave — always red, bigger */}
      <button
        onClick={onLeave}
        title="Opuść kanał"
        className="w-14 h-14 rounded-full bg-red-600 hover:bg-red-700 flex items-center justify-center text-2xl text-white transition-all touch-manipulation select-none"
      >
        📵
      </button>
    </div>
  )
}
