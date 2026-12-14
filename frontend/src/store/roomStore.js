import { create } from 'zustand'

export const useRoomStore = create((set) => ({
  rooms: [],
  selectedRoom: null,
  selectedChannel: null,
  channels: [],
  setRooms: (rooms) => set({ rooms }),
  setSelectedRoom: (room) => set({ selectedRoom: room, selectedChannel: null }),
  setSelectedChannel: (channel) => set({ selectedChannel: channel }),
  setChannels: (channels) => set({ channels }),
}))
