import { useRoomStore } from '../../store/roomStore'
import { useWsStore } from '../../store/wsStore'
import VoiceView from '../voice/VoiceView'
import TextChannelView from '../chat/TextChannelView'
import IdleView from '../common/IdleView'

export default function MainPanel({ webRTC, ws, voiceWs, onLeaveVoice }) {
  const { selectedChannel } = useRoomStore()
  const { isInVoice, currentChannelId } = useWsStore()

  if (!selectedChannel && !isInVoice) {
    return (
      <div className="flex-1 bg-gray-50 flex items-center justify-center">
        <IdleView />
      </div>
    )
  }

  if (isInVoice) {
    return (
      <div className="flex-1 bg-gray-50 overflow-hidden">
        <VoiceView webRTC={webRTC} ws={voiceWs} onLeave={onLeaveVoice} />
      </div>
    )
  }

  if (selectedChannel?.type === 'TEXT') {
    return (
      <div className="flex-1 bg-white overflow-hidden flex flex-col">
        <TextChannelView ws={ws} />
      </div>
    )
  }

  if (selectedChannel?.type === 'VOICE') {
    return (
      <div className="flex-1 bg-gray-50 overflow-hidden">
        <VoiceView webRTC={webRTC} ws={voiceWs} onLeave={onLeaveVoice} />
      </div>
    )
  }

  return null
}
