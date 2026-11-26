import ModalPortal from '../../../components/ModalPortal';

const PAYMENT_LABELS = {
  efectivo: { label: 'Efectivo', badge: 'bg-green-100 text-green-700', icon: 'ph-money' },
  tarjeta: { label: 'Tarjeta POS', badge: 'bg-blue-100 text-panda-blue', icon: 'ph-credit-card' },
  digital: { label: 'Yape / Plin', badge: 'bg-purple-100 text-purple-700', icon: 'ph-device-mobile' }
};

function formatDateTime(isoStr) {
  if (!isoStr) return '-';
  return new Date(isoStr).toLocaleString('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export default function VentaDetalleModal({ venta, onClose }) {
  if (!venta) return null;

  const payMeta = PAYMENT_LABELS[venta.metodoPago] || PAYMENT_LABELS.efectivo;
  const items = venta.items || [];

  return (
    <ModalPortal>
      <div
        id="modal-detalle-venta"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        className="fixed inset-0 z-50 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
      >
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-100 flex flex-col max-h-[90vh]">
        {/* Cabecera */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-panda-blue flex items-center justify-center text-xl">
              <i className="ph ph-receipt"></i>
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900">
                Ticket #{venta.codigoTicket}
              </h3>
              <p className="text-xs text-gray-500">{formatDateTime(venta.fechaVenta)}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            aria-label="Cerrar detalle de ticket"
          >
            <i className="ph ph-x text-xl"></i>
          </button>
        </div>

        {/* Cuerpo */}
        <div className="p-6 space-y-4 overflow-y-auto custom-scrollbar">
          {/* Metadatos del ticket */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                Vendedor / Cajero
              </p>
              <p className="text-sm font-bold text-gray-900 mt-0.5">
                {venta.vendedor?.nombre || 'Recepcionista'}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                Comprador
              </p>
              {venta.cliente ? (
                <p className="text-sm font-bold text-gray-900 mt-0.5">
                  {venta.cliente.nombre}{' '}
                  <span className="text-xs font-mono font-normal text-gray-500">
                    ({venta.cliente.dni})
                  </span>
                </p>
              ) : (
                <p className="text-sm font-medium text-gray-600 mt-0.5">
                  Venta de Mostrador (Anónima)
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-100">
            <span className="text-xs font-semibold text-gray-500">Método de Pago</span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${payMeta.badge}`}
            >
              <i className={`ph ${payMeta.icon}`}></i>
              {payMeta.label}
            </span>
          </div>

          {/* Detalle de productos */}
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              Productos Vendidos ({venta.totalUnidades || items.length})
            </p>

            {items.length === 0 ? (
              <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 text-xs text-gray-500 text-center">
                Esta venta no tiene ítems detallados registrados en <code>detalle_ventas</code>.
              </div>
            ) : (
              <div className="border border-gray-200 rounded-xl divide-y divide-gray-100 overflow-hidden">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 flex items-center justify-between gap-3 bg-white"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 p-1 rounded-lg border border-gray-200 bg-white flex items-center justify-center flex-shrink-0">
                        {item.imagenUrl ? (
                          <img
                            src={item.imagenUrl}
                            alt={item.nombre}
                            className="max-h-full max-w-full object-contain"
                          />
                        ) : (
                          <i className="ph ph-package text-lg text-gray-300"></i>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                          {item.nombre}
                        </p>
                        <p className="text-[11px] text-gray-500">
                          {item.cantidad} × S/ {Number(item.precioUnitario || 0).toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm font-bold text-gray-900 flex-shrink-0">
                      S/ {Number(item.subtotal || 0).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer Total */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wider font-semibold text-gray-400">
              Total Cobrado
            </p>
            <p className="text-xl font-black text-panda-blue">
              S/ {Number(venta.total || 0).toFixed(2)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-gray-200 hover:bg-gray-300 text-gray-800 transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
    </ModalPortal>
  );
}
