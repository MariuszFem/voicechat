import client from './client'

export const getAllUsers = () => client.get('/api/users/all').then((r) => r.data)

export const changePassword = (oldPassword, newPassword) =>
  client.put('/api/users/me/password', { oldPassword, newPassword }).then((r) => r.data)

export const getDmHistory = (otherUser) =>
  client.get(`/api/dm/${otherUser}/history`).then((r) => r.data)
