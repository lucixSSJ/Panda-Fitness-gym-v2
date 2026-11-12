export default function AjustesView({
  isDark,
  applyTheme,
  stripeKey,
  setStripeKey,
  paypalClientId,
  setPaypalClientId,
  ipTorniquete,
  setIpTorniquete,
  bloqueoAuto,
  setBloqueoAuto,
  maxCapacidadSketch,
  setMaxCapacidadSketch,
  recordatorioWsp,
  setRecordatorioWsp,
  alertaCumple,
  setAlertaCumple,
  triggerToast
}) {
  return (
    <div className="admin-view space-y-6 block animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Tarjeta Tema y Apariencia */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 sm:p-6 lg:col-span-2">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center">
              <div
                className={
                  isDark
                    ? 'w-10 h-10 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center text-xl mr-3'
                    : 'w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center text-xl mr-3'
                }
              >
                <i className={isDark ? 'ph-fill ph-moon text-2xl' : 'ph ph-sun text-2xl'}></i>
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-gray-900">
                  Tema y Apariencia del Sistema
                </h3>
                <p className="text-xs text-gray-500">
                  Alterna la interfaz entre Modo Claro y Modo Oscuro
                </p>
              </div>
            </div>
            <span
              className={
                isDark
                  ? 'px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30'
                  : 'px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200'
              }
            >
              {isDark ? 'Modo Oscuro' : 'Modo Claro'}
            </span>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => applyTheme('light', true)}
              className={
                !isDark
                  ? 'flex-1 sm:flex-initial px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 border border-gray-200 transition-all bg-panda-blue text-white shadow-sm'
                  : 'flex-1 sm:flex-initial px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 border border-gray-700 text-gray-400 hover:text-white transition-all'
              }
            >
              <i className="ph ph-sun text-lg"></i>
              <span>Modo Claro</span>
            </button>
            <button
              onClick={() => applyTheme('dark', true)}
              className={
                isDark
                  ? 'flex-1 sm:flex-initial px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 border border-blue-500/30 transition-all bg-panda-blue text-white shadow-sm'
                  : 'flex-1 sm:flex-initial px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all'
              }
            >
              <i className="ph ph-moon text-lg"></i>
              <span>Modo Oscuro</span>
            </button>
          </div>
        </div>

        {/* Tarjeta APIs Pagos */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 sm:p-6">
          <div className="flex items-center mb-5">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-panda-blue flex items-center justify-center text-xl mr-3">
              <i className="ph ph-credit-card"></i>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-gray-900">
              Pasarelas de Pago
            </h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Stripe API Key (Producción)
              </label>
              <input
                type="password"
                value={stripeKey}
                onChange={(e) => setStripeKey(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs sm:text-sm text-gray-700 font-mono focus:border-panda-blue outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                PayPal Client ID
              </label>
              <input
                type="text"
                value={paypalClientId}
                onChange={(e) => setPaypalClientId(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs sm:text-sm text-gray-700 font-mono focus:border-panda-blue outline-none transition-colors"
              />
            </div>
            <button
              onClick={() =>
                triggerToast(
                  'Credenciales Guardadas',
                  'Las llaves de Stripe y PayPal se actualizaron correctamente.'
                )
              }
              className="w-full mt-2 bg-gray-900 hover:bg-black text-white py-2.5 rounded-lg text-sm font-semibold transition-colors"
            >
              Guardar Credenciales
            </button>
          </div>
        </div>

        {/* Tarjeta Hardware Torniquetes */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 sm:p-6">
          <div className="flex items-center mb-5">
            <div className="w-10 h-10 rounded-lg bg-gray-100 text-gray-600 flex items-center justify-center text-xl mr-3">
              <i className="ph ph-door"></i>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-gray-900">
              Hardware &amp; Torniquetes
            </h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                IP Torniquete Principal (Entrada)
              </label>
              <div className="flex">
                <input
                  type="text"
                  value={ipTorniquete}
                  onChange={(e) => setIpTorniquete(e.target.value)}
                  className="flex-1 min-w-0 bg-gray-50 border border-gray-200 rounded-l-lg p-2.5 text-xs sm:text-sm text-gray-700 font-mono focus:border-panda-blue outline-none"
                />
                <button
                  onClick={() =>
                    triggerToast(
                      'Ping Exitoso',
                      `Torniquete en ${ipTorniquete} respondió en 4ms.`
                    )
                  }
                  className="bg-gray-200 px-4 rounded-r-lg border-y border-r border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-300 transition-colors"
                >
                  Ping
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between p-3.5 bg-gray-50 rounded-lg border border-gray-100">
              <div>
                <p className="text-sm font-bold text-gray-900">Bloqueo Automático</p>
                <p className="text-xs text-gray-500">Si miembro debe pago</p>
              </div>
              <div className="relative inline-block w-10 mr-1 align-middle select-none transition duration-200 ease-in">
                <input
                  type="checkbox"
                  id="toggle1"
                  checked={bloqueoAuto}
                  onChange={(e) => setBloqueoAuto(e.target.checked)}
                  className="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 appearance-none cursor-pointer"
                />
                <label
                  htmlFor="toggle1"
                  className="toggle-label block overflow-hidden h-5 rounded-full bg-gray-300 cursor-pointer"
                ></label>
              </div>
            </div>
          </div>
        </div>

        {/* Tarjeta Control de Aforo y Capacidad (Boceto - Sin funcionalidad aún) */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 sm:p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <i className="ph ph-users-three text-2xl"></i>
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900">
                Control de Aforo y Capacidad
              </h3>
              <p className="text-xs text-gray-500">
                Límite máximo permitido de personas en sala simultáneamente
              </p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label
                htmlFor="input-max-capacidad"
                className="block text-xs font-medium text-gray-700 mb-1"
              >
                Aforo Máximo del Gimnasio (personas)
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  id="input-max-capacidad"
                  min="1"
                  max="500"
                  value={maxCapacidadSketch}
                  onChange={(e) => setMaxCapacidadSketch(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    triggerToast(
                      'Vista de Prototipo',
                      'La configuración de capacidad aún no está conectada a la base de datos.'
                    )
                  }
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors whitespace-nowrap flex items-center"
                >
                  <i className="ph ph-floppy-disk mr-1.5"></i> Guardar
                </button>
              </div>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg border border-gray-100 text-xs text-gray-600 space-y-1">
              <div className="flex items-center justify-between">
                <span>Umbral Verde (Normal):</span>
                <span className="font-semibold text-emerald-600">&lt; 70% de ocupación</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Umbral Ámbar (Moderado - Alto):</span>
                <span className="font-semibold text-amber-600">70% - 89% de ocupación</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Umbral Rojo (Casi lleno / Lleno):</span>
                <span className="font-semibold text-red-600">&ge; 90% de ocupación</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tarjeta Notificaciones */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 sm:p-6 lg:col-span-2">
          <div className="flex items-center mb-5">
            <div className="w-10 h-10 rounded-lg bg-green-50 text-green-600 flex items-center justify-center text-xl mr-3">
              <i className="ph ph-whatsapp-logo"></i>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-gray-900">
              Automatización WhatsApp / Email
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="pr-2">
                <p className="text-sm font-bold text-gray-900">
                  Recordatorio de Cobro (WSP)
                </p>
                <p className="text-xs text-gray-500">Enviar 3 días antes de vencimiento</p>
              </div>
              <div className="relative inline-block w-10 flex-shrink-0 align-middle select-none">
                <input
                  type="checkbox"
                  id="toggle2"
                  checked={recordatorioWsp}
                  onChange={(e) => setRecordatorioWsp(e.target.checked)}
                  className="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 appearance-none cursor-pointer"
                />
                <label
                  htmlFor="toggle2"
                  className="toggle-label block overflow-hidden h-5 rounded-full bg-gray-300 cursor-pointer"
                ></label>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="pr-2">
                <p className="text-sm font-bold text-gray-900">Alerta Cumpleaños (Email)</p>
                <p className="text-xs text-gray-500">Con cupón del 10% en tienda</p>
              </div>
              <div className="relative inline-block w-10 flex-shrink-0 align-middle select-none">
                <input
                  type="checkbox"
                  id="toggle3"
                  checked={alertaCumple}
                  onChange={(e) => setAlertaCumple(e.target.checked)}
                  className="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 appearance-none cursor-pointer"
                />
                <label
                  htmlFor="toggle3"
                  className="toggle-label block overflow-hidden h-5 rounded-full bg-gray-300 cursor-pointer"
                ></label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

