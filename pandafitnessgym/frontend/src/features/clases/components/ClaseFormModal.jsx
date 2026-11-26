const DIAS_PRESETS = [
  'Lunes a Viernes',
  'Lunes a Sábado',
  'Todos los días',
  'Lunes, Miércoles y Viernes',
  'Martes y Jueves',
  'Sábados',
  'Sábados y Domingos'
];

const CATEGORIAS = [
  { id: 'funcional', label: 'Funcional' },
  { id: 'cardio', label: 'Cardio / Cycling' },
  { id: 'fuerza', label: 'Fuerza / CrossFit' },
  { id: 'baile', label: 'Baile / Zumba' },
  { id: 'movilidad', label: 'Yoga / Movilidad' }
];

const NIVELES = ['Todos los niveles', 'Principiante', 'Intermedio', 'Avanzado'];

export default function ClaseFormModal({
  isOpen,
  onClose,
  editingClaseId,
  form,
  setForm,
  entrenadores = [],
  guardando,
  onSubmit
}) {
  if (!isOpen) return null;

  const sinEntrenadores = entrenadores.length === 0;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-gray-900/55 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
    >
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-gray-100 overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-panda-blue flex items-center justify-center text-xl">
              <i className="ph ph-calendar-plus"></i>
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-base">
                {editingClaseId ? 'Editar Clase Grupal' : 'Nueva Clase Grupal'}
              </h3>
              <p className="text-xs text-gray-500">
                Asigna un entrenador activo, horario y cupo máximo para socios y agenda.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg"
          >
            <i className="ph ph-x text-xl"></i>
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-4 overflow-y-auto">
          {sinEntrenadores && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
              <i className="ph ph-warning-circle text-lg flex-shrink-0 mt-0.5"></i>
              <span>
                No hay entrenadores activos registrados en la base de datos. Primero registra o
                activa un usuario con rol <strong>Entrenador</strong> en Gestión de Personal.
              </span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Nombre de la Clase *
            </label>
            <input
              type="text"
              required
              value={form.nombre}
              onChange={(e) => setForm((p) => ({ ...p, nombre: e.target.value }))}
              placeholder="Ej: CrossFit WOD, Spinning Pro, Zumba..."
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none"
            />
          </div>

          {/* Entrenador obligatorio desde la BD + Sala */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Entrenador Asignado *
              </label>
              <select
                required
                disabled={sinEntrenadores}
                value={form.entrenador_id}
                onChange={(e) => setForm((p) => ({ ...p, entrenador_id: e.target.value }))}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none disabled:opacity-50"
              >
                <option value="">Selecciona un entrenador...</option>
                {entrenadores.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nombre}
                    {t.especialidad ? ` (${t.especialidad})` : ''}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-gray-400 mt-1">
                Esta clase aparecerá en su vista de Agenda &amp; Clases para tomar asistencia.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Sala / Zona *</label>
              <input
                type="text"
                required
                value={form.sala}
                onChange={(e) => setForm((p) => ({ ...p, sala: e.target.value }))}
                placeholder="Ej: Sala Funcional, Box A..."
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none"
              />
            </div>
          </div>

          {/* Días y Horario */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Días de la Semana *
            </label>
            <select
              value={DIAS_PRESETS.includes(form.dia_semana) ? form.dia_semana : '__custom'}
              onChange={(e) => {
                if (e.target.value !== '__custom') {
                  setForm((p) => ({ ...p, dia_semana: e.target.value }));
                }
              }}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none mb-2"
            >
              {DIAS_PRESETS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
              {!DIAS_PRESETS.includes(form.dia_semana) && (
                <option value="__custom">Personalizado ({form.dia_semana})</option>
              )}
            </select>
            <input
              type="text"
              required
              value={form.dia_semana}
              onChange={(e) => setForm((p) => ({ ...p, dia_semana: e.target.value }))}
              placeholder="Ej: Lunes, Miércoles y Viernes"
              className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2 text-xs text-gray-700 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Hora Inicio *</label>
              <input
                type="time"
                required
                value={form.hora_inicio}
                onChange={(e) => setForm((p) => ({ ...p, hora_inicio: e.target.value }))}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Hora Fin *</label>
              <input
                type="time"
                required
                value={form.hora_fin}
                onChange={(e) => setForm((p) => ({ ...p, hora_fin: e.target.value }))}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Cupo Máx. *</label>
              <input
                type="number"
                required
                min={1}
                max={200}
                value={form.cupo_maximo}
                onChange={(e) => setForm((p) => ({ ...p, cupo_maximo: e.target.value }))}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Categoría</label>
              <select
                value={form.categoria}
                onChange={(e) => setForm((p) => ({ ...p, categoria: e.target.value }))}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none"
              >
                {CATEGORIAS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Nivel</label>
              <select
                value={form.nivel}
                onChange={(e) => setForm((p) => ({ ...p, nivel: e.target.value }))}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none"
              >
                {NIVELES.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando || sinEntrenadores || !form.entrenador_id}
              className="bg-panda-blue hover:bg-panda-blueHover disabled:opacity-50 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-md shadow-panda-blue/20 flex items-center gap-1.5"
            >
              {guardando && <i className="ph ph-spinner animate-spin"></i>}
              <span>{editingClaseId ? 'Guardar Cambios' : 'Crear Clase'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
