import { useRef, useEffect, useState, useCallback } from 'react'
import { useWsStore } from '../../store/wsStore'
import { useAuthStore } from '../../store/authStore'

const COLORS = ['#000000', '#C41E3A', '#2563eb', '#16a34a', '#d97706', '#7c3aed', '#ffffff']

export default function Whiteboard({ channelId, ws, onClose }) {
  const canvasRef = useRef(null)
  const isDrawing = useRef(false)
  const lastPos = useRef(null)
  const [tool, setTool] = useState('pen')
  const [color, setColor] = useState('#000000')
  const [size, setSize] = useState(4)
  const { stompClient } = useWsStore()
  const myUsername = useAuthStore((s) => s.username)

  // Subscribe to whiteboard messages
  useEffect(() => {
    if (!stompClient?.connected) return
    const sub = stompClient.subscribe(`/topic/room/${channelId}`, (frame) => {
      try {
        const msg = JSON.parse(frame.body)
        if (msg.type === 'WHITEBOARD' && msg.sender !== myUsername) {
          drawRemoteStroke(msg.data)
        }
        if (msg.type === 'WHITEBOARD_CLEAR') {
          clearCanvas()
        }
      } catch (_) {}
    })
    return () => { try { sub.unsubscribe() } catch (_) {} }
  }, [stompClient, channelId, myUsername])

  const getPos = (e, canvas) => {
    const rect = canvas.getBoundingClientRect()
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    return {
      x: (clientX - rect.left) / rect.width,
      y: (clientY - rect.top) / rect.height,
    }
  }

  const drawStroke = useCallback((ctx, from, to, strokeColor, strokeSize, eraserMode) => {
    const canvas = ctx.canvas
    ctx.beginPath()
    ctx.moveTo(from.x * canvas.width, from.y * canvas.height)
    ctx.lineTo(to.x * canvas.width, to.y * canvas.height)
    ctx.strokeStyle = eraserMode ? '#ffffff' : strokeColor
    ctx.lineWidth = eraserMode ? strokeSize * 4 : strokeSize
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.stroke()
  }, [])

  const drawRemoteStroke = useCallback((data) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    drawStroke(ctx, data.from, data.to, data.color, data.size, data.eraser)
  }, [drawStroke])

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight
    clearCanvas()
  }, [clearCanvas])

  const startDraw = (e) => {
    e.preventDefault()
    isDrawing.current = true
    const canvas = canvasRef.current
    lastPos.current = getPos(e, canvas)
  }

  const draw = (e) => {
    e.preventDefault()
    if (!isDrawing.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const pos = getPos(e, canvas)
    const from = lastPos.current
    const to = pos
    const eraser = tool === 'eraser'

    drawStroke(ctx, from, to, color, size, eraser)

    // Send via WebSocket
    if (ws) {
      ws.sendChat(channelId, {
        type: 'WHITEBOARD',
        sender: myUsername,
        data: { from, to, color, size, eraser },
      })
    }

    lastPos.current = pos
  }

  const stopDraw = () => { isDrawing.current = false }

  const handleClear = () => {
    clearCanvas()
    if (ws) {
      ws.sendChat(channelId, {
        type: 'WHITEBOARD_CLEAR',
        sender: myUsername,
        data: {},
      })
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-80 flex flex-col">
      {/* Toolbar */}
      <div className="bg-white border-b border-gray-200 px-4 py-2 flex items-center gap-4 flex-wrap">
        <span className="font-semibold text-gray-800">🖊 Tablica</span>

        {/* Tool selector */}
        <div className="flex gap-1">
          <button
            onClick={() => setTool('pen')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              tool === 'pen' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            ✏️ Rysuj
          </button>
          <button
            onClick={() => setTool('eraser')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              tool === 'eraser' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            🧹 Gumka
          </button>
        </div>

        {/* Color picker */}
        <div className="flex gap-1 items-center">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => { setColor(c); setTool('pen') }}
              className={`w-6 h-6 rounded-full border-2 transition-all ${
                color === c && tool === 'pen' ? 'border-primary scale-110' : 'border-gray-300'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
          <input
            type="color"
            value={color}
            onChange={(e) => { setColor(e.target.value); setTool('pen') }}
            className="w-6 h-6 rounded cursor-pointer border border-gray-300"
            title="Własny kolor"
          />
        </div>

        {/* Size slider */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Rozmiar:</span>
          <input
            type="range"
            min="1"
            max="20"
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="w-24"
          />
          <span className="text-xs text-gray-600 w-4">{size}</span>
        </div>

        <button
          onClick={handleClear}
          className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors"
        >
          🗑 Wyczyść
        </button>

        <button
          onClick={onClose}
          className="ml-auto px-4 py-1.5 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors"
        >
          Zamknij
        </button>
      </div>

      {/* Canvas */}
      <div className="flex-1 bg-white m-4 rounded-xl overflow-hidden shadow-xl">
        <canvas
          ref={canvasRef}
          className="w-full h-full"
          style={{ cursor: tool === 'eraser' ? 'cell' : 'crosshair', touchAction: 'none' }}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={stopDraw}
          onMouseLeave={stopDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={stopDraw}
        />
      </div>
    </div>
  )
}
