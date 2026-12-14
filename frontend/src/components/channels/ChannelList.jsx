export default function ChannelList({
  label,
  channels,
  selectedId,
  onSelect,
  canManage,
  onAddChannel,
  type,
  isInVoice,
  currentChannelId,
}) {
  return (
    <div className="mb-2">
      <div className="flex items-center justify-between px-3 mb-1">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{label}</span>
        {canManage && (
          <button
            className="text-gray-400 hover:text-white transition-colors text-sm leading-none"
            onClick={onAddChannel}
            title={`Dodaj kanał`}
          >
            +
          </button>
        )}
      </div>

      {channels.length === 0 && (
        <p className="text-xs text-gray-500 px-3 py-1">Brak kanałów</p>
      )}

      {channels.map((ch) => {
        const isActive = ch.id === selectedId
        const isCurrentVoice = type === 'VOICE' && ch.id === currentChannelId && isInVoice

        return (
          <button
            key={ch.id}
            onClick={() => onSelect(ch)}
            className={`w-full flex items-center gap-2 px-3 py-1.5 rounded mx-1 text-left transition-colors ${
              isActive || isCurrentVoice
                ? 'bg-navy text-white'
                : 'text-gray-400 hover:bg-navy hover:text-gray-200'
            }`}
            style={{ width: 'calc(100% - 8px)' }}
          >
            <span className="text-sm">{type === 'TEXT' ? '#' : '🔊'}</span>
            <span className="text-sm truncate">{ch.name}</span>
            {isCurrentVoice && (
              <span className="ml-auto text-xs bg-primary text-white px-1.5 py-0.5 rounded-full">LIVE</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
