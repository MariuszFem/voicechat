import { create } from 'zustand'

export const useWsStore = create((set, get) => ({
  stompClient: null,
  dmStompClient: null,
  localStream: null,
  screenStream: null,
  peerConnections: {},
  earlyIceCandidates: {},
  isMuted: false,
  isCamOff: true,
  isSharingScreen: false,
  isHandRaised: false,
  participants: [],
  currentChannelId: null,
  currentChannelType: null,
  currentRoomId: null,
  currentRoomType: null,
  messages: [],
  dmMessages: {},
  dmUnread: {},
  isInVoice: false,

  setStompClient: (c) => set({ stompClient: c }),
  setDmStompClient: (c) => set({ dmStompClient: c }),
  setLocalStream: (s) => set({ localStream: s }),
  setScreenStream: (s) => set({ screenStream: s }),
  setPeerConnections: (pc) => set({ peerConnections: pc }),
  setEarlyIceCandidates: (eic) => set({ earlyIceCandidates: eic }),
  setIsMuted: (v) => set({ isMuted: v }),
  setIsCamOff: (v) => set({ isCamOff: v }),
  setIsSharingScreen: (v) => set({ isSharingScreen: v }),
  setIsHandRaised: (v) => set({ isHandRaised: v }),
  setParticipants: (p) => set({ participants: p }),
  setCurrentChannelId: (id) => set({ currentChannelId: id }),
  setCurrentChannelType: (t) => set({ currentChannelType: t }),
  setCurrentRoomId: (id) => set({ currentRoomId: id }),
  setCurrentRoomType: (t) => set({ currentRoomType: t }),
  setMessages: (msgs) => set({ messages: msgs }),
  setDmMessages: (dms) => set({ dmMessages: dms }),
  setDmUnread: (u) => set({ dmUnread: u }),
  setIsInVoice: (v) => set({ isInVoice: v }),

  addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),

  addDmMessage: (username, msg) =>
    set((state) => ({
      dmMessages: {
        ...state.dmMessages,
        [username]: [...(state.dmMessages[username] || []), msg],
      },
    })),

  incrementDmUnread: (username) =>
    set((state) => ({
      dmUnread: {
        ...state.dmUnread,
        [username]: (state.dmUnread[username] || 0) + 1,
      },
    })),

  clearDmUnread: (username) =>
    set((state) => ({
      dmUnread: { ...state.dmUnread, [username]: 0 },
    })),

  updateParticipantMic: (peerId, isMuted) =>
    set((state) => ({
      participants: state.participants.map((p) =>
        p.peerId === peerId ? { ...p, isMuted } : p
      ),
    })),

  updateParticipantHand: (peerId, isHandRaised) =>
    set((state) => ({
      participants: state.participants.map((p) =>
        p.peerId === peerId ? { ...p, isHandRaised } : p
      ),
    })),
}))
