import { useEffect, useState } from 'react';

export default function AssignRoutineModal({
  isOpen,
  onClose,
  alumnos,
  defaultSocioId,
  routineDraft,
  onAssignRoutine,
  triggerToast
}) {
  const [socioId, setSocioId] = useState('');
  const [nombreRutina, setNombreRutina] = useState('Fuerza & Hipertrofia Fase 2');
  const [frecuencia, setFrecuencia] = useState('4 Días / sem');
  const [vigencia, setVigencia] = useState('4 Semanas');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (defaultSocioId) {
      setSocioId(String(defaultSocioId));
    } else if (alumnos.length > 0) {
      setSocioId(String(alumnos[0].id));
    }
  }, [isOpen, defaultSocioId, alumnos]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!socioId) {
      triggerToast('Selecciona un alumno', 'Debes elegir un alumno para asignar la rutina.', 'error');
      return;
    }
    setGuardando(true);
    try {
      await onAssignRoutine({
        socio_id: Number(socioId),
        nombre: nombreRutina.trim(),
        frecuencia_semanal: frecuencia,
        vigencia
      });
      onClose();
    } catch (error) {
      triggerToast(
        'Error',
        error.response?.data?.mensaje || 'No se pudo asignar la rutina.',
        'error'
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div
      id="modal-asignar-rutina"
      onClick={(e) => {
        if (e.target === e.currentTarget && !guardando) onClose();
      }}
      className="fixed inset-0 z-50 animate-fade-in bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-panda-blue flex items-center justify-center text-xl font-bold flex-shrink-0">
              <i className="ph ph-check-square"></i>
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Asignar Rutina</h3>
              <p className="text-xs text-gray-500">Vincular plan de ejercicios a un alumno</p>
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
              Seleccionar Alumno *
            </label>
            <select
              required
              value={socioId}
              onChange={(e) => setSocioId(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
            >
              {alumnos.length === 0 ? (
                <option value="">No hay socios registrados</option>
              ) : (
                alumnos.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nombre} ({a.plan})
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Nombre de la Rutina *
            </label>
            <input
              type="text"
              required
              value={nombreRutina}
              onChange={(e) => setNombreRutina(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Frecuencia Semanal
              </label>
              <select
                value={frecuencia}
                onChange={(e) => setFrecuencia(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
              >
                <option value="3 Días / sem">3 Días / sem</option>
                <option value="4 Días / sem">4 Días / sem</option>
                <option value="5 Días / sem">5 Días / sem</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Vigencia</label>
              <select
                value={vigencia}
                onChange={(e) => setVigencia(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
              >
                <option value="4 Semanas">4 Semanas</option>
                <option value="6 Semanas">6 Semanas</option>
                <option value="8 Semanas">8 Semanas</option>
              </select>
            </div>
          </div>

          <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-xs text-gray-600">
            <strong className="text-gray-800">Ejercicios incluidos ({routineDraft.length}):</strong>{' '}
            {routineDraft.length > 0
              ? routineDraft.join(', ')
              : 'Sin ejercicios seleccionados en el constructor.'}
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
              disabled={guardando || alumnos.length === 0}
              className="bg-panda-blue hover:bg-panda-blueHover disabled:opacity-60 text-white px-4 py-2 rounded-lg text-xs font-semibold transition-all shadow-md shadow-panda-blue/20"
            >
              {guardando ? 'Asignando...' : 'Confirmar y Enviar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
