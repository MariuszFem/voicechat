import { useRef, useCallback } from 'react'
import { useAuthStore } from '../store/authStore'
import { useWsStore } from '../store/wsStore'
import { useToastStore } from '../store/toastStore'
import { joinAttendance, leaveAttendance } from '../api/attendance'

const rtcConfig = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'turn:openrelay.metered.ca:80',  username: 'openrelayproject', credential: 'openrelayproject' },
    { urls: 'turn:openrelay.metered.ca:443', username: 'openrelayproject', credential: 'openrelayproject' },
    { urls: 'turn:openrelay.metered.ca:443?transport=tcp', username: 'openrelayproject', credential: 'openrelayproject' },
  ],
}

async function applyBitrateConstraint(pc, maxKbps = 2500) {
  for (const sender of pc.getSenders()) {
    if (sender.track?.kind === 'video') {
      const params = sender.getParameters()
      if (!params.encodings?.length) params.encodings = [{}]
      params.encodings[0].maxBitrate = maxKbps * 1000
      params.encodings[0].maxFramerate = 15
      await sender.setParameters(params).catch(() => {})
    }
  }
}

export function useWebRTC(sendSignalFn) {
  const pcsRef        = useRef({})   // peerId -> RTCPeerConnection
  const earlyIceRef   = useRef({})   // peerId -> RTCIceCandidate[]
  const channelIdRef  = useRef(null)
  const roomTypeRef   = useRef(null)
  const sendFnRef     = useRef(sendSignalFn)
  const screenSendersRef = useRef({}) // peerId -> RTCRtpSender[] (ścieżki ekranu)
  sendFnRef.current = sendSignalFn

  // ── helpers ──────────────────────────────────────────────────────────────

  const myUsername = () => useAuthStore.getState().username
  const myRole     = () => useAuthStore.getState().role
  const store      = () => useWsStore.getState()

  const emit = useCallback((data) => {
    const ch = channelIdRef.current
    if (ch) sendFnRef.current?.(ch, data)
  }, [])

  const addParticipant = (peerId, username, role) => {
    useWsStore.setState((s) => {
      if (s.participants.find(p => p.peerId === peerId)) return {}
      return { participants: [...s.participants, { peerId, username, role, isMuted: false, isHandRaised: false }] }
    })
  }

  const removeParticipant = (peerId) => {
    useWsStore.setState((s) => ({
      participants: s.participants.filter(p => p.peerId !== peerId),
    }))
  }

  // ── peer connection ───────────────────────────────────────────────────────

  const createPc = useCallback((peerId) => {
    // Close existing
    pcsRef.current[peerId]?.close()

    const pc = new RTCPeerConnection(rtcConfig)
    pcsRef.current[peerId] = pc

    screenSendersRef.current[peerId] = []

    // Add local tracks
    const localStream = store().localStream
    if (localStream) {
      localStream.getTracks().forEach(t => pc.addTrack(t, localStream))
    }
    // Jeśli właśnie udostępniamy ekran, nowy uczestnik też go dostaje
    const screen = store().screenStream
    if (screen) {
      screenSendersRef.current[peerId] = screen.getTracks().map(t => pc.addTrack(t, screen))
    }

    // Pierwsza negocjacja idzie ręcznie (join/offer/answer). Każda kolejna zmiana
    // (ekran, kamera, restart ICE) wywołuje to zdarzenie i wymaga nowej oferty.
    pc.negotiationEnabled = false
    pc.onnegotiationneeded = async () => {
      if (!pc.negotiationEnabled || pc.signalingState !== 'stable') return
      try {
        await pc.setLocalDescription(await pc.createOffer())
        await applyBitrateConstraint(pc)
        emit({ type: 'offer', from: myUsername(), to: peerId, sdp: pc.localDescription, role: myRole() })
      } catch (_) {}
    }

    pc.onicecandidate = (e) => {
      if (e.candidate) {
        emit({ type: 'ice', from: myUsername(), to: peerId, candidate: e.candidate })
      }
    }

    pc.oniceconnectionstatechange = () => {
      if (pc.iceConnectionState === 'failed') pc.restartIce()
    }

    pc.ontrack = (e) => {
      const stream = e.streams[0]
      if (!stream) return
      const isAudio = e.track.kind === 'audio'
      useWsStore.setState((s) => ({
        participants: s.participants.map(p => {
          if (p.peerId !== peerId) return p
          const next = { ...p, streams: { ...(p.streams || {}), [stream.id]: stream } }
          if (stream.id === p.screenStreamId) next.screenStream = stream   // ekran
          else if (isAudio) next.remoteStream = stream                     // głos + kamera
          return next
        }),
      }))
    }

    return pc
  }, [emit])

  // ── flush buffered ICE ────────────────────────────────────────────────────

  const flushIce = async (peerId) => {
    const pc = pcsRef.current[peerId]
    if (!pc || !pc.remoteDescription) return
    const candidates = earlyIceRef.current[peerId] || []
    for (const c of candidates) {
      await pc.addIceCandidate(new RTCIceCandidate(c)).catch(() => {})
    }
    delete earlyIceRef.current[peerId]
  }

  // ── signal handler ────────────────────────────────────────────────────────

  const handleSignal = useCallback(async (data) => {
    if (!data || data.from === myUsername()) return

    const peerId = data.from

    switch (data.type) {

      case 'join': {
        // A new peer joined — we (as existing peer) create an offer
        addParticipant(peerId, data.username || peerId, data.role)
        const pc = createPc(peerId)
        const offer = await pc.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: true })
        await pc.setLocalDescription(offer)
        await applyBitrateConstraint(pc)
        emit({ type: 'offer', from: myUsername(), to: peerId, sdp: pc.localDescription, role: myRole() })
        const { isSharingScreen, screenStream } = store()
        if (isSharingScreen && screenStream) {
          emit({ type: 'screen-start', from: myUsername(), role: myRole(), streamId: screenStream.id })
        }
        break
      }

      case 'leave': {
        pcsRef.current[peerId]?.close()
        delete pcsRef.current[peerId]
        delete screenSendersRef.current[peerId]
        delete earlyIceRef.current[peerId]
        removeParticipant(peerId)
        break
      }

      case 'offer': {
        if (data.to !== myUsername()) return
        let pc = pcsRef.current[peerId]
        if (pc && pc.remoteDescription && pc.signalingState !== 'closed') {
          // renegocjacja istniejącego połączenia (np. ktoś włączył ekran)
          if (pc.signalingState !== 'stable') {
            if (myUsername() < peerId) return          // obie strony oferują naraz: jedna ustępuje
            await pc.setLocalDescription({ type: 'rollback' })
          }
        } else {
          addParticipant(peerId, data.username || peerId, data.role)
          pc = createPc(peerId)
        }
        await pc.setRemoteDescription(new RTCSessionDescription(data.sdp))
        pc.negotiationEnabled = true
        await flushIce(peerId)
        const answer = await pc.createAnswer()
        await pc.setLocalDescription(answer)
        await applyBitrateConstraint(pc)
        emit({ type: 'answer', from: myUsername(), to: peerId, sdp: pc.localDescription })
        break
      }

      case 'answer': {
        if (data.to !== myUsername()) return
        const pc = pcsRef.current[peerId]
        if (pc?.signalingState === 'have-local-offer') {
          pc.negotiationEnabled = true
          await pc.setRemoteDescription(new RTCSessionDescription(data.sdp))
          await flushIce(peerId)
        }
        break
      }

      case 'ice': {
        if (data.to !== myUsername()) return
        const pc = pcsRef.current[peerId]
        if (pc?.remoteDescription) {
          await pc.addIceCandidate(new RTCIceCandidate(data.candidate)).catch(() => {})
        } else {
          earlyIceRef.current[peerId] = [...(earlyIceRef.current[peerId] || []), data.candidate]
        }
        break
      }

      case 'screen-start': {
        const roomType = roomTypeRef.current
        const me = myRole()
        // In EXAM rooms students only see teacher's screen
        if (roomType === 'EXAM' && me !== 'TEACHER' && data.role !== 'TEACHER') return
        useWsStore.setState((s) => ({
          participants: s.participants.map(p => p.peerId === peerId ? {
            ...p, isSharingScreen: true, screenStreamId: data.streamId,
            screenStream: p.streams?.[data.streamId] || null,
          } : p),
        }))
        break
      }

      case 'screen-stop': {
        useWsStore.setState((s) => ({
          participants: s.participants.map(p => p.peerId === peerId
            ? { ...p, isSharingScreen: false, screenStreamId: null, screenStream: null } : p),
        }))
        break
      }

      case 'mute': {
        useWsStore.getState().updateParticipantMic(peerId, data.isMuted)
        break
      }

      case 'raise-hand': {
        useWsStore.getState().updateParticipantHand(peerId, data.isHandRaised)
        break
      }

      default: break
    }
  }, [createPc, emit])

  // ── join voice ────────────────────────────────────────────────────────────

  const joinVoice = useCallback(async (channelId, roomId, roomType) => {
    channelIdRef.current = channelId
    roomTypeRef.current  = roomType
    useWsStore.getState().setCurrentChannelId(channelId)
    useWsStore.getState().setCurrentRoomId(roomId)
    useWsStore.getState().setCurrentRoomType(roomType)
    useWsStore.getState().setIsInVoice(true)

    // Self card
    useWsStore.getState().setParticipants([{
      peerId: myUsername(), username: myUsername(), role: myRole(),
      isMuted: false, isHandRaised: false, isSelf: true,
    }])

    // Get microphone
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false })
      useWsStore.getState().setLocalStream(stream)
      useWsStore.getState().setIsMuted(false)
    } catch (err) {
      useToastStore.getState().show('Brak dostępu do mikrofonu: ' + err.message, 'error')
    }

    // Record attendance
    try { await joinAttendance(roomId, channelId) } catch (_) {}

    // Announce presence — all existing peers will send us an offer
    emit({ type: 'join', from: myUsername(), username: myUsername(), role: myRole() })
  }, [emit])

  // ── po zerwaniu i wznowieniu WebSocket ─────────────────────────────────────

  const rejoinVoice = useCallback(async () => {
    const channelId = channelIdRef.current
    if (!channelId) return
    Object.values(pcsRef.current).forEach(pc => pc.close())
    pcsRef.current = {}
    earlyIceRef.current = {}
    screenSendersRef.current = {}
    useWsStore.setState((s) => ({ participants: s.participants.filter(p => p.isSelf) }))
    try { await joinAttendance(store().currentRoomId, channelId) } catch (_) {}
    emit({ type: 'join', from: myUsername(), username: myUsername(), role: myRole() })
  }, [emit])

  // ── leave voice ───────────────────────────────────────────────────────────

  const leaveVoice = useCallback(async () => {
    emit({ type: 'leave', from: myUsername() })

    Object.values(pcsRef.current).forEach(pc => pc.close())
    pcsRef.current = {}
    earlyIceRef.current = {}
    screenSendersRef.current = {}

    const { localStream, screenStream, currentRoomId } = store()
    localStream?.getTracks().forEach(t => t.stop())
    screenStream?.getTracks().forEach(t => t.stop())
    useWsStore.getState().setLocalStream(null)
    useWsStore.getState().setScreenStream(null)

    try { if (currentRoomId) await leaveAttendance(currentRoomId) } catch (_) {}

    useWsStore.getState().setIsInVoice(false)
    useWsStore.getState().setParticipants([])
    useWsStore.getState().setCurrentChannelId(null)
    useWsStore.getState().setCurrentRoomId(null)
    useWsStore.getState().setIsMuted(false)
    useWsStore.getState().setIsCamOff(true)
    useWsStore.getState().setIsSharingScreen(false)
    useWsStore.getState().setIsHandRaised(false)
    channelIdRef.current = null
    roomTypeRef.current  = null
  }, [emit])

  // ── controls ──────────────────────────────────────────────────────────────

  const toggleMute = useCallback(() => {
    const { localStream, isMuted } = store()
    if (!localStream) return
    const newMuted = !isMuted
    localStream.getAudioTracks().forEach(t => { t.enabled = !newMuted })
    useWsStore.getState().setIsMuted(newMuted)
    useWsStore.getState().updateParticipantMic(myUsername(), newMuted)
    emit({ type: 'mute', from: myUsername(), isMuted: newMuted })
  }, [emit])

  const toggleCamera = useCallback(async () => {
    const { isCamOff, localStream } = store()
    const newOff = !isCamOff
    useWsStore.getState().setIsCamOff(newOff)

    if (!newOff) {
      try {
        const vs = await navigator.mediaDevices.getUserMedia({ video: true })
        const track = vs.getVideoTracks()[0]
        localStream?.addTrack(track)
        for (const [peerId, pc] of Object.entries(pcsRef.current)) {
          const screenSenders = screenSendersRef.current[peerId] || []
          const sender = pc.getSenders().find(s => s.track?.kind === 'video' && !screenSenders.includes(s))
          sender ? await sender.replaceTrack(track) : pc.addTrack(track, localStream)
        }
      } catch (err) {
        useToastStore.getState().show('Nie można uruchomić kamery: ' + err.message, 'error')
        useWsStore.getState().setIsCamOff(true)
      }
    } else {
      localStream?.getVideoTracks().forEach(t => { t.stop(); localStream.removeTrack(t) })
    }
  }, [])

  const toggleHand = useCallback(() => {
    const newHand = !store().isHandRaised
    useWsStore.getState().setIsHandRaised(newHand)
    useWsStore.getState().updateParticipantHand(myUsername(), newHand)
    emit({ type: 'raise-hand', from: myUsername(), isHandRaised: newHand })
  }, [emit])

  const startScreenShare = useCallback(async () => {
    if (roomTypeRef.current === 'EXAM' && myRole() !== 'TEACHER') {
      useToastStore.getState().show('Tylko nauczyciel może udostępniać ekran podczas egzaminu', 'error')
      return
    }
    if (/Mobi/i.test(navigator.userAgent) || !navigator.mediaDevices?.getDisplayMedia) {
      useToastStore.getState().show('Udostępnianie ekranu niedostępne na tym urządzeniu', 'error')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { width: { max: 1920 }, height: { max: 1080 }, frameRate: { max: 15 } },
        audio: false,
      })
      useWsStore.getState().setScreenStream(stream)
      useWsStore.getState().setIsSharingScreen(true)

      const track = stream.getVideoTracks()[0]
      // Najpierw informacja, który strumień jest ekranem, potem same ścieżki
      emit({ type: 'screen-start', from: myUsername(), role: myRole(), streamId: stream.id })
      for (const [peerId, pc] of Object.entries(pcsRef.current)) {
        const sender = pc.addTrack(track, stream)   // wywoła renegocjację (onnegotiationneeded)
        screenSendersRef.current[peerId] = [...(screenSendersRef.current[peerId] || []), sender]
      }
      track.onended = () => stopScreenShare()
    } catch (err) {
      if (err.name !== 'NotAllowedError') {
        useToastStore.getState().show('Błąd udostępniania ekranu: ' + err.message, 'error')
      }
    }
  }, [emit])

  const stopScreenShare = useCallback(async () => {
    const { screenStream } = store()
    screenStream?.getTracks().forEach(t => t.stop())
    useWsStore.getState().setScreenStream(null)
    useWsStore.getState().setIsSharingScreen(false)

    for (const [peerId, pc] of Object.entries(pcsRef.current)) {
      for (const sender of screenSendersRef.current[peerId] || []) {
        try { pc.removeTrack(sender) } catch (_) {}
      }
      screenSendersRef.current[peerId] = []
    }
    emit({ type: 'screen-stop', from: myUsername() })
  }, [emit])

  return { handleSignal, joinVoice, rejoinVoice, leaveVoice, toggleMute, toggleCamera, toggleHand, startScreenShare, stopScreenShare }
}
