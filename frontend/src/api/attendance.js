import client from './client'

export const joinAttendance = (roomId, channelId) =>
  client.post('/api/attendance/join', { roomId, channelId }).then((r) => r.data)

export const leaveAttendance = (roomId) =>
  client.post('/api/attendance/leave', { roomId }).then((r) => r.data)
