import ModalPortal from '../../../components/ModalPortal';

const WEEKDAYS = [
  { id: 1, short: 'Lun', full: 'Lunes' },
  { id: 2, short: 'Mar', full: 'Martes' },
  { id: 3, short: 'Mié', full: 'Miércoles' },
  { id: 4, short: 'Jue', full: 'Jueves' },
  { id: 5, short: 'Vie', full: 'Viernes' },
  { id: 6, short: 'Sáb', full: 'Sábado' },
  { id: 0, short: 'Dom', full: 'Domingo' }
];

const CATEGORIAS = [
  { id: 'funcional', label: 'Funcional' },
  { id: 'cardio', label: 'Cardio / Cycling' },
  { id: 'fuerza', label: 'Fuerza / CrossFit' },
  { id: 'baile', label: 'Baile / Zumba' },
  { id: 'movilidad', label: 'Yoga / Movilidad' }
];

const NIVELES = ['Todos los niveles', 'Principiante', 'Intermedio', 'Avanzado'];

function normalizeDayText(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function parseSelectedDays(diaSemana) {
  const text = normalizeDayText(diaSemana);
  if (!text) return [1, 2, 3, 4, 5];
  if (text.includes('todos')) return [1, 2, 3, 4, 5, 6, 0];

  const order = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
  const rangeMatch = text.match(
    /(domingo|lunes|martes|miercoles|jueves|viernes|sabado)s?\s+a\s+(domingo|lunes|martes|miercoles|jueves|viernes|sabado)s?/
  );
  if (rangeMatch) {
    const start = order.indexOf(rangeMatch[1]);
    const end = order.indexOf(rangeMatch[2]);
    if (start !== -1 && end !== -1) {
      const days = [];
      let cur = start;
      for (let i = 0; i < 7; i += 1) {
        days.push(cur);
        if (cur === end) break;
        cur = (cur + 1) % 7;
      }
      return days;
    }
  }

  const matched = [];
  order.forEach((name, idx) => {
    if (text.includes(name)) matched.push(idx);
  });
  return matched.length > 0 ? matched : [1, 2, 3, 4, 5];
}

function formatSelectedDays(dayIds) {
  const ordered = WEEKDAYS.filter((d) => dayIds.includes(d.id));
  if (ordered.length === 0) return '';
  if (ordered.length === 7) return 'Todos los días';

  const ids = ordered.map((d) => d.id);
  if (ids.join(',') === '1,2,3,4,5') return 'Lunes a Viernes';
  if (ids.join(',') === '1,2,3,4,5,6') return 'Lunes a Sábado';
  if (ordered.length === 1) return ordered[0].full;

  const names = ordered.map((d) => d.full);
  return `${names.slice(0, -1).join(', ')} y ${names[names.length - 1]}`;
}

function addMinutesToTime(hhmm, minutesToAdd = 90) {
  const match = String(hhmm || '').match(/^(\d{2}):(\d{2})/);
  if (!match) return hhmm;
  const totalMinutes = Number(match[1]) * 60 + Number(match[2]) + minutesToAdd;
  const clamped = Math.min(totalMinutes, 23 * 60 + 59);
  const hh = String(Math.floor(clamped / 60)).padStart(2, '0');
  const mm = String(clamped % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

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
  const selectedDays = parseSelectedDays(form.dia_semana);

  const toggleDay = (dayId) => {
    const exists = selectedDays.includes(dayId);
    const next = exists
      ? selectedDays.filter((id) => id !== dayId)
      : [...selectedDays, dayId];
    if (next.length === 0) return; // Siempre al menos 1 día seleccionado
    setForm((p) => ({ ...p, dia_semana: formatSelectedDays(next) }));
  };

  const applyDaysPreset = (presetLabel) => {
    setForm((p) => ({ ...p, dia_semana: presetLabel }));
  };

  const handleHoraInicioChange = (nuevaHoraInicio) => {
    setForm((p) => ({
      ...p,
      hora_inicio: nuevaHoraInicio,
      hora_fin: nuevaHoraInicio ? addMinutesToTime(nuevaHoraInicio, 90) : p.hora_fin
    }));
  };

  return (
    <ModalPortal>
      <div
        id="modal-clase-grupal"
        onClick={(e) => {
          if (e.target === e.currentTarget && !guardando) onClose();
        }}
        className="fixed inset-0 z-50 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
      >
        <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl border border-gray-100 overflow-hidden max-h-[90vh] flex flex-col">
          {/* Cabecera */}
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-panda-blue flex items-center justify-center text-xl font-bold flex-shrink-0">
                <i className="ph ph-calendar-plus"></i>
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-base sm:text-lg">
                  {editingClaseId ? 'Editar Clase Grupal' : 'Nueva Clase Grupal'}
                </h3>
                <p className="text-xs text-gray-500">
                  Asigna un entrenador activo, horario y cupo máximo para la agenda del gimnasio
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={guardando}
              onClick={onClose}
              className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 p-1.5 rounded-lg transition-colors disabled:opacity-50"
              aria-label="Cerrar modal"
            >
              <i className="ph ph-x text-xl"></i>
            </button>
          </div>

          {/* Cuerpo */}
          <form onSubmit={onSubmit} className="p-6 space-y-4 overflow-y-auto no-scrollbar">
            {sinEntrenadores && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
                <i className="ph ph-warning-circle text-lg flex-shrink-0 mt-0.5"></i>
                <span>
                  No hay entrenadores activos registrados en la base de datos. Primero registra o
                  activa un usuario con rol <strong>Entrenador</strong> en Gestión de Personal.
                </span>
              </div>
            )}

            {/* Fila 1: Nombre de la Clase */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Nombre de la Clase <span className="text-panda-red">*</span>
              </label>
              <input
                type="text"
                required
                value={form.nombre}
                onChange={(e) => setForm((p) => ({ ...p, nombre: e.target.value }))}
                placeholder="Ej: CrossFit WOD, Spinning Pro, Zumba Masterclass..."
                className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
              />
            </div>

            {/* Fila 2: Entrenador Asignado (ancho completo para no recortar nombres largos) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Entrenador Asignado <span className="text-panda-red">*</span>
              </label>
              <select
                required
                disabled={sinEntrenadores}
                value={form.entrenador_id}
                onChange={(e) => setForm((p) => ({ ...p, entrenador_id: e.target.value }))}
                className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all disabled:opacity-50"
              >
                <option value="">Selecciona un entrenador...</option>
                {entrenadores.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nombre}
                    {t.especialidad ? ` — ${t.especialidad}` : ''}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-gray-500 mt-1">
                Esta clase aparecerá automáticamente en la vista Agenda &amp; Clases del entrenador para tomar asistencia.
              </p>
            </div>

            {/* Fila 3: Sala y Cupo Máximo */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Sala / Zona <span className="text-panda-red">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.sala}
                  onChange={(e) => setForm((p) => ({ ...p, sala: e.target.value }))}
                  placeholder="Ej: Sala Funcional, Salón A..."
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Cupo Máx. <span className="text-panda-red">*</span>
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={200}
                  value={form.cupo_maximo}
                  onChange={(e) => setForm((p) => ({ ...p, cupo_maximo: e.target.value }))}
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                />
              </div>
            </div>

            {/* Fila 4: Días de la Semana (selector interactivo limpio) */}
            <div className="pt-2 border-t border-gray-100">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Días de la Semana <span className="text-panda-red">*</span>
                </label>
                <div className="flex items-center gap-1.5">
                  {[
                    { label: 'Lun–Vie', value: 'Lunes a Viernes' },
                    { label: 'Lun–Sáb', value: 'Lunes a Sábado' },
                    { label: 'Todos', value: 'Todos los días' }
                  ].map((p) => (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => applyDaysPreset(p.value)}
                      className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors ${
                        form.dia_semana === p.value
                          ? 'bg-blue-100 text-panda-blue'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {WEEKDAYS.map((day) => {
                  const active = selectedDays.includes(day.id);
                  return (
                    <button
                      key={day.id}
                      type="button"
                      onClick={() => toggleDay(day.id)}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                        active
                          ? 'bg-panda-blue border-panda-blue text-white shadow-sm'
                          : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-panda-blue/50'
                      }`}
                    >
                      {day.short}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-gray-500 mt-1.5">
                Programación: <strong className="text-gray-800">{form.dia_semana}</strong>
              </p>
            </div>

            {/* Fila 5: Horario (+1h 30m automático al cambiar hora inicio) */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Hora Inicio <span className="text-panda-red">*</span>
                </label>
                <input
                  type="time"
                  required
                  value={form.hora_inicio}
                  onChange={(e) => handleHoraInicioChange(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Hora Fin <span className="text-panda-red">*</span>
                  <span className="text-[10px] font-medium text-gray-400 ml-1">(+1h 30m auto)</span>
                </label>
                <input
                  type="time"
                  required
                  value={form.hora_fin}
                  onChange={(e) => setForm((p) => ({ ...p, hora_fin: e.target.value }))}
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none"
                />
              </div>
            </div>

            {/* Fila 6: Categoría y Nivel */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Categoría</label>
                <select
                  value={form.categoria}
                  onChange={(e) => setForm((p) => ({ ...p, categoria: e.target.value }))}
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none"
                >
                  {CATEGORIAS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Nivel</label>
                <select
                  value={form.nivel}
                  onChange={(e) => setForm((p) => ({ ...p, nivel: e.target.value }))}
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none"
                >
                  {NIVELES.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Footer Acciones */}
            <div className="flex justify-end items-center gap-3 pt-4 border-t border-gray-100">
              <button
                type="button"
                disabled={guardando}
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando || sinEntrenadores || !form.entrenador_id}
                className="bg-panda-blue hover:bg-panda-blueHover disabled:opacity-50 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-panda-blue/20 transition-all active:scale-[0.98] flex items-center gap-2"
              >
                {guardando && <i className="ph ph-spinner animate-spin text-base"></i>}
                <span>{editingClaseId ? 'Guardar Cambios' : 'Crear Clase Grupal'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </ModalPortal>
  );
}
