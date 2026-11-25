export default function PlanModal({
  planModalOpen,
  setPlanModalOpen,
  editingPlanId,
  planForm,
  setPlanForm,
  handlePlanSubmit,
  guardandoPlan
}) {
  if (!planModalOpen) return null;

  return (
    <div
      id="modal-nuevo-plan"
      onClick={(e) => {
        if (e.target === e.currentTarget && !guardandoPlan) setPlanModalOpen(false);
      }}
      className="fixed inset-0 z-50 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-100 flex flex-col max-h-[90vh] transform transition-all">
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-panda-blue flex items-center justify-center text-xl font-bold flex-shrink-0">
              <i className="ph ph-ticket"></i>
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900">
                {editingPlanId !== null ? 'Editar Plan' : 'Crear Nuevo Plan'}
              </h3>
              <p className="text-xs text-gray-500">
                {editingPlanId !== null
                  ? `Modificando en base de datos: ${planForm.nombre}`
                  : 'Configura y guarda el plan en la base de datos'}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={guardandoPlan}
            onClick={() => setPlanModalOpen(false)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-50"
            aria-label="Cerrar modal"
          >
            <i className="ph ph-x text-xl"></i>
          </button>
        </div>

        <form onSubmit={handlePlanSubmit} className="overflow-y-auto p-6 space-y-4 no-scrollbar">
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
              Nombre del Plan <span className="text-panda-red">*</span>
            </label>
            <input
              type="text"
              required
              value={planForm.nombre}
              onChange={(e) => setPlanForm({ ...planForm, nombre: e.target.value })}
              placeholder="Ej. Plan Pro Panda Anual"
              className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                Duración (en días) <span className="text-panda-red">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={planForm.duracion_dias}
                  onChange={(e) => setPlanForm({ ...planForm, duracion_dias: e.target.value })}
                  placeholder="Ej. 30"
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg pr-14 p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                />
                <span className="absolute right-3.5 top-2.5 text-xs font-semibold text-gray-400 select-none pointer-events-none">
                  Días
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                Precio (S/) <span className="text-panda-red">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs font-bold text-gray-400">
                  S/
                </span>
                <input
                  type="number"
                  step="0.50"
                  min="0"
                  required
                  value={planForm.precio}
                  onChange={(e) => setPlanForm({ ...planForm, precio: e.target.value })}
                  placeholder="129.00"
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg pl-8 p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
              Descripción <span className="text-gray-400 font-normal lowercase">(opcional)</span>
            </label>
            <textarea
              rows="3"
              value={planForm.descripcion}
              onChange={(e) => setPlanForm({ ...planForm, descripcion: e.target.value })}
              placeholder="Ej. Acceso Total 24/7 con todas las áreas incluidas, sala de musculación y clases grupales."
              className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all resize-none"
            ></textarea>
          </div>

          {editingPlanId === null && (
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                Estado del Plan
              </label>
              <select
                value={planForm.activo ? '1' : '0'}
                onChange={(e) => setPlanForm({ ...planForm, activo: e.target.value === '1' })}
                className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all cursor-pointer"
              >
                <option value="1">Activo (Visible y disponible para venta/asignación)</option>
                <option value="0">Inactivo (Desactivado / Pausado)</option>
              </select>
            </div>
          )}

          <div className="pt-4 border-t border-gray-100 flex items-center justify-end space-x-3">
            <button
              type="button"
              disabled={guardandoPlan}
              onClick={() => setPlanModalOpen(false)}
              className="px-4 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardandoPlan}
              className="bg-panda-blue hover:bg-panda-blueHover disabled:opacity-60 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center shadow-md shadow-panda-blue/20"
            >
              {guardandoPlan ? (
                <>
                  <i className="ph ph-spinner animate-spin font-bold mr-2"></i>
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <i className="ph ph-check font-bold mr-2"></i>
                  <span>
                    {editingPlanId !== null ? 'Guardar Cambios' : 'Confirmar y Guardar'}
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

