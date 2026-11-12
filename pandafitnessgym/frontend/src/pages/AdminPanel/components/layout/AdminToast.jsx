export default function AdminToast({ toast }) {
  return (
    <div
      className={`fixed bottom-6 right-6 z-50 flex items-center px-4 py-3 bg-gray-900 text-white rounded-xl shadow-2xl space-x-3 transition-all duration-300 transform border border-gray-800 ${
        toast.visible
          ? 'translate-y-0 opacity-100'
          : 'translate-y-20 opacity-0 pointer-events-none'
      }`}
    >
      <div
        className={`p-1.5 rounded-lg flex-shrink-0 ${
          toast.type === 'error'
            ? 'bg-red-500/20 text-red-400'
            : 'bg-green-500/20 text-green-400'
        }`}
      >
        <i
          className={`ph ${
            toast.type === 'error' ? 'ph-warning-circle' : 'ph-check-circle'
          } text-xl`}
        ></i>
      </div>
      <div>
        <p className="text-sm font-bold text-white">{toast.title}</p>
        <p className="text-xs text-gray-300">{toast.message}</p>
      </div>
    </div>
  );
}

