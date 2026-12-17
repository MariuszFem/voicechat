import { useRef, useCallback } from 'react'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { useAuthStore } from '../store/authStore'
import { useWsStore } from '../store/wsStore'
import { useToastStore } from '../store/toastStore'

const STOMP_HEADERS = (token) => ({
  Authorization: `Bearer ${token}`,
  'ngrok-skip-browser-warning': 'true',
})

// voice: true - połączenie kanału głosowego (z niego korzysta też tablica)
export function useWebSocket({ voice = false } = {}) {
  const clientRef = useRef(null)
  const dmClientRef = useRef(null)
  const subscriptionsRef = useRef([])
  const channelRef = useRef(null)
  const pendingRef = useRef([])   // sygnały czekające na połączenie

  const setStompClient = useWsStore((s) => s.setStompClient)
  const setDmStompClient = useWsStore((s) => s.setDmStompClient)

  const connect = useCallback((channelId, onMessage, onSignal, onReconnect) => {
    const token = useAuthStore.getState().token
    if (!token) return

    if (clientRef.current) {
      try { clientRef.current.deactivate() } catch (_) {}
    }

    channelRef.current = channelId
    let wasConnected = false

    const client = new Client({
      webSocketFactory: () => new SockJS('/ws'),
      connectHeaders: STOMP_HEADERS(token),
      reconnectDelay: 5000,
      onConnect: () => {
        if (voice) setStompClient(client)
        const sub1 = client.subscribe(`/topic/room/${channelId}`, (frame) => {
          try { onMessage && onMessage(JSON.parse(frame.body)) } catch (_) {}
        })
        const sub2 = client.subscribe(`/topic/signal/${channelId}`, (frame) => {
          try { onSignal && onSignal(JSON.parse(frame.body)) } catch (_) {}
        })
        subscriptionsRef.current = [sub1, sub2]

        pendingRef.current
          .filter((p) => p.channelId === channelId)
          .forEach((p) => client.publish({ destination: `/app/signal/${channelId}`, body: JSON.stringify(p.data) }))
        pendingRef.current = []
        if (wasConnected) onReconnect?.()
        wasConnected = true
      },
      onDisconnect: () => {
        useToastStore.getState().show('WebSocket rozłączony. Próba ponownego połączenia...', 'info')
      },
      onStompError: () => {
        useToastStore.getState().show('Błąd połączenia WebSocket', 'error')
      },
    })

    client.activate()
    clientRef.current = client
  }, [setStompClient, voice])

  const disconnect = useCallback(() => {
    subscriptionsRef.current.forEach((s) => { try { s.unsubscribe() } catch (_) {} })
    subscriptionsRef.current = []
    if (clientRef.current) {
      try { clientRef.current.deactivate() } catch (_) {}
      clientRef.current = null
    }
    if (voice) setStompClient(null)
  }, [setStompClient, voice])

  const sendChat = useCallback((channelId, message) => {
    const c = clientRef.current
    if (c?.connected) {
      c.publish({ destination: `/app/room/${channelId}/chat`, body: JSON.stringify(message) })
    }
  }, [])

  const sendSignal = useCallback((channelId, data) => {
    const c = clientRef.current
    if (c?.connected && channelRef.current === channelId) {
      c.publish({ destination: `/app/signal/${channelId}`, body: JSON.stringify(data) })
    } else {
      pendingRef.current.push({ channelId, data })
    }
  }, [])

  const connectDm = useCallback((username, onDm) => {
    const token = useAuthStore.getState().token
    if (!token) return

    if (dmClientRef.current?.active) {
      dmClientRef.current.subscribe(`/topic/dm/${username}`, (frame) => {
        try { onDm && onDm(JSON.parse(frame.body)) } catch (_) {}
      })
      return
    }

    const client = new Client({
      webSocketFactory: () => new SockJS('/ws'),
      connectHeaders: STOMP_HEADERS(token),
      reconnectDelay: 5000,
      onConnect: () => {
        setDmStompClient(client)
        client.subscribe(`/topic/dm/${username}`, (frame) => {
          try { onDm && onDm(JSON.parse(frame.body)) } catch (_) {}
        })
      },
    })

    client.activate()
    dmClientRef.current = client
  }, [setDmStompClient])

  const sendDm = useCallback((message) => {
    const c = clientRef.current || dmClientRef.current
    if (c?.connected) {
      c.publish({ destination: `/app/dm`, body: JSON.stringify(message) })
    }
  }, [])

  const getClient = useCallback(() => clientRef.current, [])

  return { connect, disconnect, sendChat, sendSignal, connectDm, sendDm, getClient }
}
