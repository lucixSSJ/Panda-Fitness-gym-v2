import { useHistorialVentas } from '../hooks/useHistorialVentas';
import VentaDetalleModal from './VentaDetalleModal';

const PAYMENT_BADGES = {
  efectivo: { label: 'Efectivo', cls: 'bg-green-100 text-green-700', icon: 'ph-money' },
  tarjeta: { label: 'Tarjeta POS', cls: 'bg-blue-100 text-panda-blue', icon: 'ph-credit-card' },
  digital: { label: 'Yape / Plin', cls: 'bg-purple-100 text-purple-700', icon: 'ph-device-mobile' }
};

function formatDateTime(isoStr) {
  if (!isoStr) return '-';
  return new Date(isoStr).toLocaleString('es-PE', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export default function HistorialVentasPanel({
  mode = 'recepcion',
  refreshSignal = 0,
  triggerToast
}) {
  const isAdmin = mode === 'admin';
  const {
    ventas,
    resumen,
    vendedores,
    loading,
    error,
    selectedVenta,
    setSelectedVenta,
    rango,
    setRango,
    desde,
    setDesde,
    hasta,
    setHasta,
    metodoPago,
    setMetodoPago,
    vendedorId,
    setVendedorId,
    cargarHistorial,
    applyAdminPreset,
    resetFilters
  } = useHistorialVentas({ mode, refreshSignal, triggerToast });

  return (
    <div className="space-y-5 animate-fade-in">
      {/* KPIs Resumen */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            Total Vendido
          </p>
          <p className="text-xl sm:text-2xl font-black text-panda-blue mt-1">
            S/ {Number(resumen.montoTotal || 0).toFixed(2)}
          </p>
          <p className="text-[11px] text-gray-500 mt-0.5">
            {resumen.totalVentas} {resumen.totalVentas === 1 ? 'ticket' : 'tickets'}
          </p>
        </div>

        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            Efectivo
          </p>
          <p className="text-lg sm:text-xl font-bold text-gray-900 mt-1">
            S/ {Number(resumen.totalEfectivo || 0).toFixed(2)}
          </p>
          <p className="text-[11px] text-green-600 font-medium mt-0.5">Caja física</p>
        </div>

        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            Tarjeta POS
          </p>
          <p className="text-lg sm:text-xl font-bold text-gray-900 mt-1">
            S/ {Number(resumen.totalTarjeta || 0).toFixed(2)}
          </p>
          <p className="text-[11px] text-panda-blue font-medium mt-0.5">Lote terminal</p>
        </div>

        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            Yape / Plin
          </p>
          <p className="text-lg sm:text-xl font-bold text-gray-900 mt-1">
            S/ {Number(resumen.totalDigital || 0).toFixed(2)}
          </p>
          <p className="text-[11px] text-purple-600 font-medium mt-0.5">Transferencia digital</p>
        </div>
      </div>

      {/* Barra de Filtros adaptada al rol */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {isAdmin ? (
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Rango de fechas */}
              <div className="flex items-center gap-1.5">
                <label className="text-xs font-semibold text-gray-500">Desde:</label>
                <input
                  type="date"
                  value={desde}
                  onChange={(e) => setDesde(e.target.value)}
                  className="bg-gray-50 border border-gray-200 text-gray-800 text-xs rounded-lg px-2.5 py-2 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <label className="text-xs font-semibold text-gray-500">Hasta:</label>
                <input
                  type="date"
                  value={hasta}
                  onChange={(e) => setHasta(e.target.value)}
                  className="bg-gray-50 border border-gray-200 text-gray-800 text-xs rounded-lg px-2.5 py-2 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none"
                />
              </div>

              {/* Atajos rápidos */}
              <div className="inline-flex items-center bg-gray-100 p-1 rounded-lg gap-0.5">
                {[
                  { id: 'hoy', label: 'Hoy' },
                  { id: '7dias', label: '7 días' },
                  { id: '30dias', label: '30 días' },
                  { id: 'todo', label: 'Todo' }
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyAdminPreset(p.id)}
                    className="px-2.5 py-1 rounded-md text-[11px] font-semibold text-gray-600 hover:bg-white hover:text-gray-900 transition-colors"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="inline-flex items-center bg-gray-100 p-1 rounded-lg self-start">
              {[
                { id: 'hoy', label: 'Hoy' },
                { id: '7dias', label: 'Últimos 7 días' },
                { id: '30dias', label: 'Últimos 30 días' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRango(opt.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    rango === opt.id
                      ? 'bg-panda-blue text-white shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {/* Filtros de Método de Pago, Vendedor (solo Admin) y Recargar */}
          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <select
                value={vendedorId}
                onChange={(e) => setVendedorId(e.target.value)}
                aria-label="Filtrar por vendedor"
                className="bg-gray-50 border border-gray-200 text-gray-700 text-xs font-semibold rounded-lg px-3 py-2 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none cursor-pointer"
              >
                <option value="todos">Todos los vendedores</option>
                {vendedores.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.nombre}
                  </option>
                ))}
              </select>
            )}

            <select
              value={metodoPago}
              onChange={(e) => setMetodoPago(e.target.value)}
              aria-label="Filtrar por método de pago"
              className="bg-gray-50 border border-gray-200 text-gray-700 text-xs font-semibold rounded-lg px-3 py-2 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none cursor-pointer"
            >
              <option value="todos">Todos los métodos</option>
              <option value="efectivo">Efectivo</option>
              <option value="tarjeta">Tarjeta POS</option>
              <option value="digital">Yape / Plin</option>
            </select>

            <button
              type="button"
              onClick={cargarHistorial}
              disabled={loading}
              className="p-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition-colors disabled:opacity-50"
              title="Recargar historial de ventas"
            >
              <i
                className={`ph ph-arrows-clockwise text-base ${
                  loading ? 'animate-spin text-panda-blue' : ''
                }`}
              ></i>
            </button>
          </div>
        </div>
      </div>

      {/* Tabla de Historial */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
                <th className="p-4 font-semibold">Ticket / Fecha</th>
                {isAdmin && <th className="p-4 font-semibold">Vendedor</th>}
                <th className="p-4 font-semibold">Comprador</th>
                <th className="p-4 font-semibold">Productos</th>
                <th className="p-4 font-semibold">Método</th>
                <th className="p-4 font-semibold text-right">Total</th>
                <th className="p-4 font-semibold text-right">Detalle</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-gray-100">
              {loading && ventas.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6} className="p-10 text-center text-gray-500">
                    <div className="flex items-center justify-center gap-2">
                      <i className="ph ph-spinner animate-spin text-xl text-panda-blue"></i>
                      <span>Cargando historial de ventas...</span>
                    </div>
                  </td>
                </tr>
              ) : error && ventas.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6} className="p-10 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <i className="ph ph-warning-circle text-3xl text-panda-red"></i>
                      <p className="text-sm font-bold text-gray-800">{error}</p>
                      <button
                        type="button"
                        onClick={cargarHistorial}
                        className="mt-1 px-4 py-2 rounded-lg bg-panda-blue text-white text-xs font-semibold hover:bg-panda-blueHover"
                      >
                        Reintentar
                      </button>
                    </div>
                  </td>
                </tr>
              ) : ventas.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6} className="p-10 text-center text-gray-500">
                    <div className="flex flex-col items-center gap-2">
                      <i className="ph ph-receipt text-4xl text-gray-300"></i>
                      <p className="text-sm font-bold text-gray-800">
                        No se encontraron ventas para los filtros seleccionados
                      </p>
                      <p className="text-xs text-gray-500">
                        {isAdmin
                          ? 'Prueba ampliando el rango de fechas o quitando filtros.'
                          : 'Las ventas que realices en tu turno aparecerán aquí.'}
                      </p>
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="mt-1 text-xs font-semibold text-panda-blue hover:underline"
                      >
                        Restablecer filtros
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                ventas.map((venta) => {
                  const pay = PAYMENT_BADGES[venta.metodoPago] || PAYMENT_BADGES.efectivo;
                  const firstProduct = venta.items?.[0]?.nombre;
                  const extraCount = Math.max(0, (venta.items?.length || 0) - 1);

                  return (
                    <tr key={venta.id} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4">
                        <p className="font-mono font-bold text-gray-900 text-xs sm:text-sm">
                          #{venta.codigoTicket}
                        </p>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          {formatDateTime(venta.fechaVenta)}
                        </p>
                      </td>

                      {isAdmin && (
                        <td className="p-4 text-xs sm:text-sm font-medium text-gray-700">
                          {venta.vendedor?.nombre || '-'}
                        </td>
                      )}

                      <td className="p-4">
                        {venta.cliente ? (
                          <div>
                            <p className="text-xs sm:text-sm font-semibold text-gray-900">
                              {venta.cliente.nombre}
                            </p>
                            <p className="text-[11px] font-mono text-gray-500">
                              DNI: {venta.cliente.dni}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-500 italic">Mostrador (Anónima)</span>
                        )}
                      </td>

                      <td className="p-4 max-w-[220px]">
                        {firstProduct ? (
                          <div>
                            <p className="text-xs font-semibold text-gray-800 truncate">
                              {firstProduct}
                              {extraCount > 0 ? ` +${extraCount} más` : ''}
                            </p>
                            <p className="text-[11px] text-gray-400">
                              {venta.totalUnidades}{' '}
                              {venta.totalUnidades === 1 ? 'unidad' : 'unidades'}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">Sin detalle</span>
                        )}
                      </td>

                      <td className="p-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${pay.cls}`}
                        >
                          <i className={`ph ${pay.icon}`}></i>
                          {pay.label}
                        </span>
                      </td>

                      <td className="p-4 text-right font-black text-gray-900">
                        S/ {Number(venta.total || 0).toFixed(2)}
                      </td>

                      <td className="p-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedVenta(venta)}
                          className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-panda-blue text-xs font-semibold transition-colors inline-flex items-center gap-1"
                        >
                          <i className="ph ph-eye text-sm"></i>
                          <span>Ver Ticket</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detalle de Productos por Ticket */}
      <VentaDetalleModal venta={selectedVenta} onClose={() => setSelectedVenta(null)} />
    </div>
  );
}
