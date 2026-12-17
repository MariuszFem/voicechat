import { useState, useEffect, useCallback, useRef } from 'react'
import { useRoomStore } from '../store/roomStore'
import { useWsStore } from '../store/wsStore'
import { useAuthStore } from '../store/authStore'
import { getRooms, getChannels } from '../api/rooms'
import { useWebSocket } from '../hooks/useWebSocket'
import { useWebRTC } from '../hooks/useWebRTC'
import Sidebar from '../components/layout/Sidebar'
import ChannelPanel from '../components/layout/ChannelPanel'
import MainPanel from '../components/layout/MainPanel'
import MembersPanel from '../components/layout/MembersPanel'
import { useToastStore } from '../store/toastStore'

export default function AppPage() {
  const { selectedRoom, selectedChannel, setRooms, setChannels, setSelectedChannel } = useRoomStore()
  const { addMessage, setMessages, isInVoice } = useWsStore()

  // Mobile nav: 'rooms' | 'channels' | 'main' | 'members'
  const [mobileTab, setMobileTab] = useState('rooms')

  const wsRef    = useRef(null)
  const rtcRef   = useRef(null)

  const ws = useWebSocket()
  wsRef.current = ws

  const voiceWs = useWebSocket({ voice: true })
  const voiceWsRef = useRef(null)
  voiceWsRef.current = voiceWs

  const webRTC = useWebRTC(useCallback((channelId, data) => {
    voiceWsRef.current?.sendSignal(channelId, data)
  }, []))
  rtcRef.current = webRTC

  // Load rooms on mount
  useEffect(() => {
    getRooms()
      .then(setRooms)
      .catch(() => useToastStore.getState().show('Nie można załadować pokoi', 'error'))
  }, [setRooms])

  // Load channels when room changes
  useEffect(() => {
    if (!selectedRoom) return
    getChannels(selectedRoom.roomId)
      .then(setChannels)
      .catch(() => useToastStore.getState().show('Nie można załadować kanałów', 'error'))
  }, [selectedRoom?.roomId, setChannels])

  // Connect WebSocket when channel selected
  useEffect(() => {
    if (!selectedChannel) return
    setMessages([])
    ws.connect(selectedChannel.id, (msg) => addMessage(msg))
    return () => ws.disconnect()
  }, [selectedChannel?.id])

  const handleJoinVoice = useCallback(async (channel) => {
    if (isInVoice) await rtcRef.current?.leaveVoice()
    setSelectedChannel(channel)
    setMobileTab('main')
    voiceWsRef.current.connect(
      channel.id,
      null,
      (signal) => rtcRef.current?.handleSignal(signal),
      () => rtcRef.current?.rejoinVoice()
    )
    await rtcRef.current?.joinVoice(channel.id, selectedRoom?.roomId, selectedRoom?.roomType)
  }, [selectedRoom, setSelectedChannel, isInVoice])

  const handleLeaveVoice = useCallback(async () => {
    await rtcRef.current?.leaveVoice()
    voiceWsRef.current.disconnect()
    setSelectedChannel(null)
  }, [setSelectedChannel])

  useEffect(() => () => voiceWsRef.current?.disconnect(), [])

  const props = { webRTC, ws, voiceWs, onJoinVoice: handleJoinVoice, onLeaveVoice: handleLeaveVoice }

  return (
    <div className="flex h-dvh w-screen overflow-hidden bg-gray-100">

      {/* ── Desktop (≥1024px): all 4 columns ── */}
      <div className="hidden lg:flex w-full h-full">
        <Sidebar {...props} />
        <ChannelPanel {...props} />
        <MainPanel {...props} />
        <MembersPanel />
      </div>

      {/* ── Mobile + Tablet (<1024px): tabbed single-panel ── */}
      <div className="flex lg:hidden flex-col w-full h-full">

        {/* Content area */}
        <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
          {mobileTab === 'rooms' && (
            <div className="flex flex-1 min-h-0">
              <Sidebar {...props} mobile />
              <ChannelPanel {...props} mobile />
            </div>
          )}
          {mobileTab === 'channels' && (
            <ChannelPanel {...props} mobile fullWidth />
          )}
          {mobileTab === 'main' && (
            <MainPanel {...props} />
          )}
          {mobileTab === 'members' && (
            <MembersPanel />
          )}
        </div>

        {/* Bottom nav */}
        <div className="bg-navy border-t border-white/10 flex flex-shrink-0" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
          {[
            { key: 'rooms',   icon: '🏫', label: 'Pokoje' },
            { key: 'channels',icon: '📋', label: 'Kanały' },
            { key: 'main',    icon: isInVoice ? '🔊' : '💬', label: isInVoice ? 'Na żywo' : 'Chat', pulse: isInVoice },
            { key: 'members', icon: '👥', label: 'Osoby' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setMobileTab(tab.key)}
              className={`flex-1 flex flex-col items-center justify-center py-2 gap-0.5 relative transition-colors ${
                mobileTab === tab.key ? 'text-primary' : 'text-gray-400'
              }`}
            >
              {tab.pulse && (
                <span className="absolute top-1 right-1/4 w-2 h-2 bg-primary rounded-full animate-pulse" />
              )}
              <span className="text-xl leading-none">{tab.icon}</span>
              <span className="text-xs">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
