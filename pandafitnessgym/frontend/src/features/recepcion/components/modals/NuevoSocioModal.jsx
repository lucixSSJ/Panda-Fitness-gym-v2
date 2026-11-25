import {
  validateEmail,
  validatePhone
} from '../../../../pages/AdminPanel/utils/personalValidation';

export default function NuevoSocioModal({
  isOpen,
  onClose,
  nuevoSocioForm,
  setNuevoSocioForm,
  planesDisponibles,
  cargandoPlanes,
  consultandoDni,
  guardandoSocio,
  onConsultarDni,
  onSubmit
}) {
  if (!isOpen) return null;

  const dniValido = /^\d{8}$/.test(nuevoSocioForm.dni.trim());
  const phoneCheck = validatePhone(nuevoSocioForm.telefono);
  const hasEmail = nuevoSocioForm.email.trim().length > 0;
  const emailCheck = hasEmail ? validateEmail(nuevoSocioForm.email) : { valid: true, message: '' };
  const selectedPlan =
    planesDisponibles.find((p) => String(p.id) === String(nuevoSocioForm.plan_id)) ||
    planesDisponibles[0] ||
    null;

  return (
    <div
      id="modal-nuevo-socio"
      onClick={(e) => {
        if (e.target === e.currentTarget && !guardandoSocio) onClose();
      }}
      className="fixed inset-0 z-50 animate-fade-in bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh] border border-gray-100">
        {/* Cabecera */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center text-xl font-bold flex-shrink-0">
              <i className="ph ph-user-plus"></i>
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-base sm:text-lg">Nuevo Socio</h3>
              <p className="text-xs text-gray-500">
                Consulta RENIEC, registra los datos del socio y asigna su plan inicial
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={guardandoSocio}
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 p-1.5 rounded-lg transition-colors disabled:opacity-50"
            aria-label="Cerrar modal"
          >
            <i className="ph ph-x text-xl"></i>
          </button>
        </div>

        {/* Formulario sin sección de Tomar Foto */}
        <div className="p-6 overflow-y-auto no-scrollbar">
          <form className="space-y-4" onSubmit={onSubmit}>
            {/* Fila 1: DNI + Consultar RENIEC */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                DNI / Documento <span className="text-panda-red">*</span>
              </label>
              <div className="flex items-stretch gap-3">
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  maxLength={8}
                  placeholder="8 dígitos"
                  value={nuevoSocioForm.dni}
                  onChange={(e) =>
                    setNuevoSocioForm((prev) => ({
                      ...prev,
                      dni: e.target.value.replace(/\D/g, '').slice(0, 8)
                    }))
                  }
                  className={`flex-1 bg-gray-50 border text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 outline-none transition-all ${
                    nuevoSocioForm.dni.length === 0
                      ? 'border-gray-200 focus:ring-panda-blue/20 focus:border-panda-blue'
                      : dniValido
                        ? 'border-emerald-400 focus:ring-emerald-200 focus:border-emerald-500'
                        : 'border-red-400 focus:ring-red-200 focus:border-red-500'
                  }`}
                />
                <button
                  type="button"
                  disabled={consultandoDni || !dniValido}
                  onClick={onConsultarDni}
                  className="whitespace-nowrap bg-panda-blue hover:bg-panda-blueHover disabled:opacity-50 text-white px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-md shadow-panda-blue/20"
                >
                  {consultandoDni ? 'Consultando...' : 'Consultar DNI'}
                </button>
              </div>
              {nuevoSocioForm.dni.length > 0 && !dniValido && (
                <p className="mt-1 text-[11px] font-medium text-red-600 flex items-center gap-1">
                  <i className="ph ph-warning-circle text-sm"></i>
                  <span>El DNI debe tener exactamente 8 dígitos ({nuevoSocioForm.dni.length}/8).</span>
                </p>
              )}
            </div>

            {/* Fila 2: Nombres y Apellidos */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Nombres <span className="text-panda-red">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Diego"
                  value={nuevoSocioForm.nombre}
                  onChange={(e) =>
                    setNuevoSocioForm((prev) => ({ ...prev, nombre: e.target.value }))
                  }
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Apellidos <span className="text-panda-red">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Salazar Rivera"
                  value={nuevoSocioForm.apellido}
                  onChange={(e) =>
                    setNuevoSocioForm((prev) => ({ ...prev, apellido: e.target.value }))
                  }
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                />
              </div>
            </div>

            {/* Fila 3: Teléfono y Correo Electrónico */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Teléfono <span className="text-panda-red">*</span>
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  maxLength={9}
                  placeholder="9XXXXXXXX (9 dígitos)"
                  value={nuevoSocioForm.telefono}
                  onChange={(e) =>
                    setNuevoSocioForm((prev) => ({
                      ...prev,
                      telefono: e.target.value.replace(/\D/g, '').slice(0, 9)
                    }))
                  }
                  className={`w-full bg-gray-50 border text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 outline-none transition-all ${
                    nuevoSocioForm.telefono.length === 0
                      ? 'border-gray-200 focus:ring-panda-blue/20 focus:border-panda-blue'
                      : phoneCheck.valid
                        ? 'border-emerald-400 focus:ring-emerald-200 focus:border-emerald-500'
                        : 'border-red-400 focus:ring-red-200 focus:border-red-500'
                  }`}
                />
                {nuevoSocioForm.telefono.length > 0 && (
                  <p
                    className={`mt-1 text-[11px] font-medium flex items-center gap-1 ${
                      phoneCheck.valid ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  >
                    <i
                      className={`ph ${
                        phoneCheck.valid ? 'ph-check-circle' : 'ph-warning-circle'
                      } text-sm`}
                    ></i>
                    <span>{phoneCheck.message}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Correo Electrónico{' '}
                  <span className="text-gray-400 font-normal">(opcional)</span>
                </label>
                <input
                  type="email"
                  placeholder="socio@correo.com"
                  value={nuevoSocioForm.email}
                  onChange={(e) =>
                    setNuevoSocioForm((prev) => ({
                      ...prev,
                      email: e.target.value.replace(/\s+/g, '')
                    }))
                  }
                  className={`w-full bg-gray-50 border text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 outline-none transition-all ${
                    !hasEmail
                      ? 'border-gray-200 focus:ring-panda-blue/20 focus:border-panda-blue'
                      : emailCheck.valid
                        ? 'border-emerald-400 focus:ring-emerald-200 focus:border-emerald-500'
                        : 'border-red-400 focus:ring-red-200 focus:border-red-500'
                  }`}
                />
                {hasEmail && (
                  <p
                    className={`mt-1 text-[11px] font-medium flex items-center gap-1 ${
                      emailCheck.valid ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  >
                    <i
                      className={`ph ${
                        emailCheck.valid ? 'ph-check-circle' : 'ph-warning-circle'
                      } text-sm`}
                    ></i>
                    <span>{emailCheck.message}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Fila 4: Selección de Plan Inicial (Select + Tarjeta Resumen) */}
            <div className="border-t border-gray-100 pt-4">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Plan o Membresía Inicial <span className="text-panda-red">*</span>
              </label>

              {cargandoPlanes && planesDisponibles.length === 0 ? (
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-500 flex items-center justify-center gap-2">
                  <i className="ph ph-spinner animate-spin text-base text-panda-blue"></i>
                  <span>Cargando planes activos desde la base de datos...</span>
                </div>
              ) : planesDisponibles.length === 0 ? (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                  No hay planes activos disponibles en la base de datos. Pide al administrador activar al menos un plan.
                </div>
              ) : (
                <div className="space-y-3">
                  <select
                    required
                    value={selectedPlan ? String(selectedPlan.id) : ''}
                    onChange={(e) => {
                      const chosen = planesDisponibles.find(
                        (p) => String(p.id) === e.target.value
                      );
                      setNuevoSocioForm((prev) => ({
                        ...prev,
                        plan_id: e.target.value,
                        plan: chosen ? chosen.nombre : ''
                      }));
                    }}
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
                        <div className="flex items-center gap-2">
                          <i className="ph-fill ph-ticket text-panda-blue text-base flex-shrink-0"></i>
                          <p className="text-sm font-bold text-gray-900 truncate">
                            {selectedPlan.nombre}
                          </p>
                        </div>
                        {selectedPlan.descripcion ? (
                          <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                            {selectedPlan.descripcion}
                          </p>
                        ) : (
                          <p className="text-xs text-gray-400 italic mt-1">
                            Sin descripción adicional.
                          </p>
                        )}
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-base font-black text-panda-blue">
                          S/ {Number(selectedPlan.precio || 0).toFixed(2)}
                        </p>
                        <p className="text-[11px] font-semibold text-gray-500">
                          {Number(selectedPlan.duracion_dias || 30)}{' '}
                          {Number(selectedPlan.duracion_dias || 30) === 1 ? 'día' : 'días'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Método de pago para el plan inicial */}
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                      Método de Pago
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'efectivo', label: 'Efectivo', icon: 'ph-money' },
                        { id: 'tarjeta', label: 'Tarjeta POS', icon: 'ph-credit-card' },
                        { id: 'digital', label: 'Yape / Plin', icon: 'ph-device-mobile' }
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() =>
                            setNuevoSocioForm((prev) => ({ ...prev, metodoPago: m.id }))
                          }
                          className={`py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all ${
                            (nuevoSocioForm.metodoPago || 'efectivo') === m.id
                              ? 'border-2 border-panda-blue bg-blue-50 text-panda-blue font-bold'
                              : 'border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50'
                          }`}
                        >
                          <i className={`ph ${m.icon} text-base`}></i>
                          <span>{m.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Acciones */}
            <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
              <button
                type="button"
                disabled={guardandoSocio}
                onClick={onClose}
                className="px-4 py-2.5 rounded-lg text-xs sm:text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardandoSocio || planesDisponibles.length === 0}
                className="bg-panda-blue hover:bg-panda-blueHover disabled:opacity-60 text-white px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all shadow-md shadow-panda-blue/20 flex items-center gap-2"
              >
                {guardandoSocio ? (
                  <>
                    <i className="ph ph-spinner animate-spin"></i>
                    <span>Registrando...</span>
                  </>
                ) : (
                  <span>
                    Registrar y Cobrar (S/ {Number(selectedPlan?.precio || 0).toFixed(2)})
                  </span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
