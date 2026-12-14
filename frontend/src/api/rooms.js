import client from './client'

export const getRooms = () => client.get('/api/rooms').then((r) => r.data)

export const createRoom = (name, description, roomType) =>
  client.post('/api/rooms', { name, description, roomType }).then((r) => r.data)

export const deleteRoom = (roomId) =>
  client.delete(`/api/rooms/${roomId}`).then((r) => r.data)

export const updateRoom = (roomId, data) =>
  client.put(`/api/rooms/${roomId}`, data).then((r) => r.data)

export const getChannels = (roomId) =>
  client.get(`/api/rooms/${roomId}/channels`).then((r) => r.data)

export const createChannel = (roomId, name, type) =>
  client.post(`/api/rooms/${roomId}/channels`, { name, type }).then((r) => r.data)

export const getMessages = (channelId) =>
  client.get(`/api/channels/${channelId}/messages`).then((r) => r.data)

export const getRoomAttendance = (roomId) =>
  client.get(`/api/rooms/${roomId}/attendance`).then((r) => r.data)
