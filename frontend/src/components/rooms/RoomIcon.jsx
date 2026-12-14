export default function RoomIcon({ room, selected, onClick }) {
  const getIcon = (name, type) => {
    if (type === 'EXAM') return '📝'
    if (name.toLowerCase().includes('mat')) return '➗'
    if (name.toLowerCase().includes('fiz')) return '⚛️'
    if (name.toLowerCase().includes('info')) return '💻'
    if (name.toLowerCase().includes('ang')) return '🇬🇧'
    return '📚'
  }

  return (
    <button
      onClick={onClick}
      className={`w-10 h-10 rounded-full flex items-center justify-center text-xl transition-all flex-shrink-0 ${
        selected
          ? 'bg-primary text-white rounded-xl'
          : 'bg-navy-light text-gray-300 hover:bg-primary hover:text-white hover:rounded-xl'
      }`}
      title={room.name}
    >
      {getIcon(room.name, room.roomType)}
    </button>
  )
}
