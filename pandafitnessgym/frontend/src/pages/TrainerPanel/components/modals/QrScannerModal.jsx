import { useState } from 'react';

export default function QrScannerModal({ isOpen, onClose, alumnos, onSelectAlumno, triggerToast }) {
  const [dniInput, setDniInput] = useState('');

  if (!isOpen) return null;

  const handleSimulateOrSearch = () => {
    const query = dniInput.trim().toLowerCase();
    const match = query
      ? alumnos.find(
          (a) =>
            String(a.dni || '').toLowerCase() === query ||
            a.nombre.toLowerCase().includes(query)
        )
      : alumnos[0];

    if (!match) {
      triggerToast('No encontrado', 'No se encontró ningún socio con ese DNI o nombre.', 'error');
      return;
    }

    onClose();
    setDniInput('');
    triggerToast('Pase Escaneado', `Identificado: ${match.nombre}. Abriendo perfil...`);
    setTimeout(() => {
      onSelectAlumno(match);
    }, 450);
  };

  return (
    <div
      id="modal-qr"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 animate-fade-in bg-gray-900/80 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div className="w-full max-w-sm bg-gray-900 rounded-3xl p-6 text-white text-center border border-gray-800 shadow-2xl relative overflow-hidden">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-2"
        >
          <i className="ph ph-x text-2xl"></i>
        </button>

        <h3 className="text-lg font-bold">Escanear Pase / Pulsera</h3>
        <p className="text-xs text-gray-400 mt-1 mb-5">
          Apunta la cámara al código QR o ingresa el DNI del alumno.
        </p>

        {/* Visor del Escáner */}
        <div className="w-52 h-52 mx-auto rounded-2xl border-2 border-panda-blue relative overflow-hidden bg-black/40 flex items-center justify-center shadow-inner">
          <div className="absolute inset-x-2 h-0.5 bg-gradient-to-r from-transparent via-panda-red to-transparent scan-line shadow-[0_0_8px_#C1272D]"></div>
          <i className="ph ph-qr-code text-6xl text-gray-600"></i>
        </div>

        <div className="mt-5 space-y-2.5">
          <input
            type="text"
            value={dniInput}
            onChange={(e) => setDniInput(e.target.value)}
            placeholder="DNI o nombre (opcional para simular)"
            className="w-full bg-gray-800 border border-gray-700 text-white text-xs rounded-xl px-3 py-2.5 focus:border-panda-blue outline-none"
          />
          <button
            type="button"
            onClick={handleSimulateOrSearch}
            className="w-full bg-panda-blue hover:bg-panda-blueHover text-white py-2.5 rounded-xl text-xs font-semibold transition-all"
          >
            Identificar Alumno
          </button>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 text-xs py-1 hover:text-white"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
