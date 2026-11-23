import { useState } from 'react';

export default function NewExerciseModal({ isOpen, onClose, onCreateExercise, triggerToast }) {
  const [nombre, setNombre] = useState('');
  const [grupoMuscular, setGrupoMuscular] = useState('pecho');
  const [equipamiento, setEquipamiento] = useState('');
  const [guardando, setGuardando] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      await onCreateExercise({
        nombre: nombre.trim(),
        grupo_muscular: grupoMuscular,
        equipamiento: equipamiento.trim()
      });
      setNombre('');
      setGrupoMuscular('pecho');
      setEquipamiento('');
      onClose();
    } catch (error) {
      triggerToast(
        'Error',
        error.response?.data?.mensaje || 'No se pudo registrar el ejercicio.',
        'error'
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div
      id="modal-nuevo-ejercicio"
      onClick={(e) => {
        if (e.target === e.currentTarget && !guardando) onClose();
      }}
      className="fixed inset-0 z-50 animate-fade-in bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-panda-blue flex items-center justify-center text-xl font-bold flex-shrink-0">
              <i className="ph ph-barbell"></i>
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Añadir Ejercicio</h3>
              <p className="text-xs text-gray-500">Registrar en biblioteca de Panda Fitness</p>
            </div>
          </div>
          <button
            type="button"
            disabled={guardando}
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg"
          >
            <i className="ph ph-x text-xl"></i>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Nombre del Ejercicio *
            </label>
            <input
              type="text"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Press Francés con Mancuernas"
              className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Grupo Muscular *
              </label>
              <select
                value={grupoMuscular}
                onChange={(e) => setGrupoMuscular(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
              >
                <option value="pecho">Pecho</option>
                <option value="espalda">Espalda</option>
                <option value="piernas">Piernas</option>
                <option value="hombros">Hombros</option>
                <option value="brazos">Brazos</option>
                <option value="core">Core / Cardio</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Equipamiento *
              </label>
              <input
                type="text"
                required
                value={equipamiento}
                onChange={(e) => setEquipamiento(e.target.value)}
                placeholder="Mancuernas, Barra, Polea..."
                className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
            <button
              type="button"
              disabled={guardando}
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="bg-panda-blue hover:bg-panda-blueHover disabled:opacity-60 text-white px-4 py-2 rounded-lg text-xs font-semibold transition-all shadow-md shadow-panda-blue/20"
            >
              {guardando ? 'Guardando...' : 'Guardar Ejercicio'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
