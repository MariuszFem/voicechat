export default function IdleView() {
  return (
    <div className="text-center px-6">
      <div className="text-6xl mb-4">🎓</div>
      <h2 className="text-2xl font-bold text-navy mb-2">EduConnect</h2>
      <p className="text-gray-500 mb-6">Platforma edukacyjna</p>
      <div className="max-w-sm mx-auto space-y-3 text-left">
        <div className="bg-white rounded-xl p-4 border border-gray-200 flex items-start gap-3">
          <span className="text-2xl">🏫</span>
          <div>
            <p className="font-medium text-gray-800 text-sm">Wybierz pokój</p>
            <p className="text-gray-500 text-xs">Kliknij ikonę pokoju na lewym pasku</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200 flex items-start gap-3">
          <span className="text-2xl">🔊</span>
          <div>
            <p className="font-medium text-gray-800 text-sm">Dołącz do kanału głosowego</p>
            <p className="text-gray-500 text-xs">Kliknij kanał głosowy, aby rozmawiać</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200 flex items-start gap-3">
          <span className="text-2xl">💬</span>
          <div>
            <p className="font-medium text-gray-800 text-sm">Pisz na kanale tekstowym</p>
            <p className="text-gray-500 text-xs">Wyślij wiadomość na kanale #</p>
          </div>
        </div>
      </div>
    </div>
  )
}
