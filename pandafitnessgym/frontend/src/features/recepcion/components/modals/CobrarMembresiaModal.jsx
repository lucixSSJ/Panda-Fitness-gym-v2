import { useEffect, useState } from 'react';

export default function CobrarMembresiaModal({
  socio,
  onClose,
  planesDisponibles,
  cargandoPlanes,
  procesandoCobro,
  onConfirmarCobro
}) {
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [metodoPago, setMetodoPago] = useState('efectivo');

  useEffect(() => {
    if (!socio || planesDisponibles.length === 0) return;
    const matchByName = planesDisponibles.find(
      (p) => p.nombre.toLowerCase() === String(socio.plan || '').toLowerCase()
    );
    setSelectedPlanId(String(matchByName ? matchByName.id : planesDisponibles[0].id));
    setMetodoPago('efectivo');
  }, [socio, planesDisponibles]);

  if (!socio) return null;

  const selectedPlan =
    planesDisponibles.find((p) => String(p.id) === String(selectedPlanId)) ||
    planesDisponibles[0] ||
    null;
  const isVencido = socio.estado === 'Vencido';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedPlan) return;
    onConfirmarCobro({
      socio_id: socio.id,
      plan_id: selectedPlan.id,
      metodoPago
    });
  };

  return (
    <div
      id="modal-cobrar-membresia"
      onClick={(e) => {
        if (e.target === e.currentTarget && !procesandoCobro) onClose();
      }}
      className="fixed inset-0 z-50 animate-fade-in bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl border border-gray-100 flex flex-col max-h-[90vh]">
        {/* Cabecera */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-panda-blue flex items-center justify-center text-xl font-bold flex-shrink-0">
              <i className="ph ph-ticket"></i>
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-base sm:text-lg">
                {isVencido ? 'Renovar Membresía' : 'Cobrar / Extender Plan'}
              </h3>
              <p className="text-xs text-gray-500">
                Registra el pago y actualiza la vigencia del socio en caja
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={procesandoCobro}
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 p-1.5 rounded-lg transition-colors disabled:opacity-50"
            aria-label="Cerrar modal"
          >
            <i className="ph ph-x text-xl"></i>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto no-scrollbar">
          {/* Resumen del Socio */}
          <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-bold text-gray-900 truncate">{socio.nombre}</p>
              <p className="text-xs text-gray-500">
                DNI: <span className="font-mono">{socio.dni}</span> · Plan actual: {socio.plan}
              </p>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Vencimiento actual: {socio.vencimiento}
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold flex-shrink-0 ${
                isVencido ? 'bg-red-100 text-panda-red' : 'bg-green-100 text-green-700'
              }`}
            >
              {socio.estado}
            </span>
          </div>

          {/* Selector de Plan */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Plan a Activar / Renovar <span className="text-panda-red">*</span>
            </label>

            {cargandoPlanes && planesDisponibles.length === 0 ? (
              <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-500 flex items-center justify-center gap-2">
                <i className="ph ph-spinner animate-spin text-base text-panda-blue"></i>
                <span>Cargando planes activos...</span>
              </div>
            ) : planesDisponibles.length === 0 ? (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                No hay planes activos disponibles en la base de datos.
              </div>
            ) : (
              <div className="space-y-3">
                <select
                  required
                  value={selectedPlan ? String(selectedPlan.id) : ''}
                  onChange={(e) => setSelectedPlanId(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm font-medium rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all cursor-pointer"
                >
                  {planesDisponibles.map((plan) => {
                    const duracion = Number(plan.duracion_dias || 30);
                    return (
                      <option key={plan.id} value={plan.id}>
                        {plan.nombre} — S/ {Number(plan.precio || 0).toFixed(2)} ({duracion}{' '}
                        {duracion === 1 ? 'día' : 'días'})
                      </option>
                    );
                  })}
                </select>

                {selectedPlan && (
                  <div className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/50 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-900 truncate">
                        {selectedPlan.nombre}
                      </p>
                      <p className="text-xs text-gray-600 mt-0.5">
                        {selectedPlan.descripcion || 'Acceso según condiciones del plan.'}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-lg font-black text-panda-blue">
                        S/ {Number(selectedPlan.precio || 0).toFixed(2)}
                      </p>
                      <p className="text-[11px] font-semibold text-gray-500">
                        +{Number(selectedPlan.duracion_dias || 30)} días
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Método de Pago */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Método de Pago
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { id: 'efectivo', label: 'Efectivo', icon: 'ph-money' },
                { id: 'tarjeta', label: 'Tarjeta POS', icon: 'ph-credit-card' },
                { id: 'digital', label: 'Yape / Plin', icon: 'ph-device-mobile' }
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMetodoPago(m.id)}
                  className={`py-2.5 rounded-xl text-xs flex flex-col items-center justify-center gap-1 transition-all ${
                    metodoPago === m.id
                      ? 'border-2 border-panda-blue bg-blue-50 text-panda-blue font-bold'
                      : 'border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50'
                  }`}
                >
                  <i className={`ph ${m.icon} text-lg`}></i>
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Acciones */}
          <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
            <button
              type="button"
              disabled={procesandoCobro}
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg text-xs sm:text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={procesandoCobro || !selectedPlan}
              className="bg-panda-blue hover:bg-panda-blueHover disabled:opacity-50 text-white px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all shadow-md shadow-panda-blue/20 flex items-center gap-2"
            >
              {procesandoCobro ? (
                <>
                  <i className="ph ph-spinner animate-spin"></i>
                  <span>Registrando pago...</span>
                </>
              ) : (
                <>
                  <i className="ph ph-check-bold"></i>
                  <span>
                    Confirmar Cobro (S/ {Number(selectedPlan?.precio || 0).toFixed(2)})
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
