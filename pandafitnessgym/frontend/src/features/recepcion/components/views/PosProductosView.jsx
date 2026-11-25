import { useState } from 'react';
import HistorialVentasPanel from '../../../ventas/components/HistorialVentasPanel';

export default function PosProductosView({
  productosDisponibles,
  filteredPosProducts,
  cargandoCatalogo,
  posSearchQuery,
  setPosSearchQuery,
  posCategory,
  setPosCategory,
  onRecargarCatalogo,
  cart,
  onAddToCart,
  onChangeItemQty,
  onRemoveFromCart,
  onClearCart,
  staffFullName,
  selectedSocio,
  onClearSelectedSocio,
  onOpenSelectSocioModal,
  paymentMethod,
  setPaymentMethod,
  ticketNumber,
  cartSubtotal,
  cartIgv,
  cartTotal,
  procesandoCobro,
  onProcessPayment,
  ventasRefreshSignal = 0,
  showToast
}) {
  const [posSubTab, setPosSubTab] = useState('nueva_venta');

  const categoriasUnicas = Array.from(
    new Set(productosDisponibles.map((p) => p.categoria || 'General'))
  ).sort((a, b) => a.localeCompare(b));

  const getQtyInCart = (productId) => {
    const found = cart.find((item) => item.producto_id === productId);
    return found ? found.quantity : 0;
  };

  return (
    <div id="view-pos" className="rec-view space-y-5 block animate-fade-in">
      {/* Sub-pestañas de Punto de Venta: Nueva Venta | Mis Ventas */}
      <div className="flex items-center space-x-2 border-b border-gray-200 bg-white px-4 pt-2 rounded-xl shadow-sm">
        <button
          type="button"
          onClick={() => setPosSubTab('nueva_venta')}
          className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
            posSubTab === 'nueva_venta'
              ? 'border-panda-blue text-panda-blue'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <i className="ph ph-shopping-cart-simple text-lg"></i>
          <span>Nueva Venta</span>
          {cart.length > 0 && (
            <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-black bg-panda-blue text-white">
              {cart.reduce((acc, item) => acc + Number(item.quantity || 0), 0)}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setPosSubTab('mis_ventas')}
          className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
            posSubTab === 'mis_ventas'
              ? 'border-panda-blue text-panda-blue'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <i className="ph ph-receipt text-lg"></i>
          <span>Mis Ventas</span>
        </button>
      </div>

      {posSubTab === 'mis_ventas' ? (
        <HistorialVentasPanel
          mode="recepcion"
          refreshSignal={ventasRefreshSignal}
          triggerToast={showToast}
        />
      ) : (
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Catálogo Exclusivo de Productos de Tienda (2/3) */}
        <div className="w-full lg:w-2/3 space-y-4">
          {/* Barra de Búsqueda + Recargar */}
          <div className="bg-white p-3 sm:p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <i className="ph ph-magnifying-glass absolute left-3.5 top-3 text-gray-400 text-lg"></i>
              <input
                type="text"
                value={posSearchQuery}
                onChange={(e) => setPosSearchQuery(e.target.value)}
                placeholder="Buscar producto por nombre o categoría..."
                className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl pl-10 pr-9 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
              />
              {posSearchQuery.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => setPosSearchQuery('')}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                  aria-label="Limpiar búsqueda"
                >
                  <i className="ph ph-x-circle text-lg"></i>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onRecargarCatalogo}
              disabled={cargandoCatalogo}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 flex-shrink-0 disabled:opacity-50"
              title="Actualizar stock y catálogo desde la base de datos"
            >
              <i
                className={`ph ph-arrows-clockwise text-base ${
                  cargandoCatalogo ? 'animate-spin text-panda-blue' : ''
                }`}
              ></i>
              <span>Actualizar Stock</span>
            </button>
          </div>

          {/* Filtros por Categoría real de BD */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => setPosCategory('todos')}
              className={`pos-cat-btn px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                posCategory === 'todos'
                  ? 'bg-panda-blue text-white shadow-sm'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              Todos ({productosDisponibles.length})
            </button>

            {categoriasUnicas.map((catName) => (
              <button
                key={catName}
                type="button"
                onClick={() => setPosCategory(catName)}
                className={`pos-cat-btn px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                  posCategory === catName
                    ? 'bg-panda-blue text-white shadow-sm'
                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {catName}
              </button>
            ))}
          </div>

          {/* Grilla de Productos */}
          {cargandoCatalogo && productosDisponibles.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 p-10 text-center text-sm text-gray-500 flex items-center justify-center gap-2 shadow-sm">
              <i className="ph ph-spinner animate-spin text-xl text-panda-blue"></i>
              <span>Cargando productos del inventario...</span>
            </div>
          ) : filteredPosProducts.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 p-10 text-center shadow-sm">
              <i className="ph ph-package text-4xl text-gray-300 mb-2"></i>
              <p className="text-sm font-bold text-gray-800">
                {productosDisponibles.length === 0
                  ? 'No hay productos activos en el inventario'
                  : 'No se encontraron productos con esos filtros'}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {productosDisponibles.length === 0
                  ? 'Agrega o activa productos desde el Panel de Administrador.'
                  : 'Prueba seleccionando otra categoría o limpiando el buscador.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              {filteredPosProducts.map((prod) => {
                const stockTotal = Number(prod.stock_actual || 0);
                const enCarrito = getQtyInCart(prod.id);
                const stockRestante = Math.max(0, stockTotal - enCarrito);
                const isAgotado = stockTotal <= 0;
                const sinMasStock = stockRestante <= 0;
                const isStockBajo = stockTotal > 0 && stockTotal <= 5;
                const precio = Number(prod.precio_venta || 0);

                return (
                  <button
                    key={prod.id}
                    type="button"
                    disabled={sinMasStock}
                    onClick={() => onAddToCart(prod)}
                    className={`text-left pos-card bg-white p-3.5 rounded-xl border shadow-sm transition-all group flex flex-col justify-between ${
                      sinMasStock
                        ? 'border-gray-200 opacity-60 cursor-not-allowed'
                        : 'border-gray-200 cursor-pointer hover:border-panda-blue hover:shadow-md'
                    }`}
                  >
                    <div>
                      {/* Imagen de Cloudinary o placeholder */}
                      <div className="h-36 w-full rounded-lg mb-3 p-2.5 overflow-hidden bg-white border border-gray-100 flex items-center justify-center relative">
                        {prod.imagen_url ? (
                          <img
                            src={prod.imagen_url}
                            alt={prod.nombre}
                            loading="lazy"
                            className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <i className="ph ph-package text-4xl text-gray-300"></i>
                        )}

                        {enCarrito > 0 && (
                          <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-panda-blue text-white text-[10px] font-black shadow">
                            {enCarrito} en ticket
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            isAgotado
                              ? 'bg-red-100 text-panda-red'
                              : isStockBajo
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-green-100 text-green-700'
                          }`}
                        >
                          {isAgotado
                            ? 'Agotado'
                            : isStockBajo
                              ? `Stock: ${stockRestante} (Bajo)`
                              : `Stock: ${stockRestante}`}
                        </span>
                      </div>

                      <h4 className="font-bold text-gray-900 text-xs sm:text-sm leading-tight mt-1 group-hover:text-panda-blue transition-colors line-clamp-2">
                        {prod.nombre}
                      </h4>
                      <p className="text-[11px] text-gray-400 mt-0.5 truncate">
                        {prod.categoria || 'General'}
                      </p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-panda-blue font-black text-base sm:text-lg">
                        S/ {precio.toFixed(2)}
                      </span>
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold transition-colors ${
                          sinMasStock
                            ? 'bg-gray-100 text-gray-400'
                            : 'bg-blue-50 text-panda-blue group-hover:bg-panda-blue group-hover:text-white'
                        }`}
                      >
                        +
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Carrito / Ticket de Venta de Productos (1/3) */}
        <div className="w-full lg:w-1/3 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
            <div className="min-w-0">
              <h3 className="font-bold text-gray-900 text-sm sm:text-base">
                Ticket de Tienda
              </h3>
              <p className="text-xs text-gray-500 truncate">
                {ticketNumber} · Cajero: <span className="font-semibold text-gray-700">{staffFullName}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={onClearCart}
              className="text-xs font-semibold text-gray-400 hover:text-panda-red transition-colors flex items-center gap-1 flex-shrink-0"
              title="Vaciar Carrito"
            >
              <i className="ph ph-trash text-base"></i>
              <span>Vaciar</span>
            </button>
          </div>

          {/* Venta anónima por defecto + vinculación opcional a un socio */}
          <div className="p-3 bg-blue-50/40 border-b border-gray-100 flex items-center justify-between gap-2">
            {selectedSocio ? (
              <>
                <div className="flex items-center gap-2 min-w-0">
                  <i className="ph-fill ph-user-check text-panda-blue text-base flex-shrink-0"></i>
                  <div className="min-w-0">
                    <p className="text-xs text-gray-900 font-bold truncate">
                      {selectedSocio.nombre}
                    </p>
                    <p className="text-[10px] text-gray-500 font-mono">DNI: {selectedSocio.dni}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    type="button"
                    onClick={onOpenSelectSocioModal}
                    className="text-xs text-panda-blue font-bold hover:underline"
                  >
                    Cambiar
                  </button>
                  <button
                    type="button"
                    onClick={onClearSelectedSocio}
                    className="p-1 rounded-md text-gray-400 hover:text-panda-red hover:bg-red-50 transition-colors"
                    title="Volver a venta anónima"
                    aria-label="Quitar socio vinculado"
                  >
                    <i className="ph ph-x text-sm"></i>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 min-w-0">
                  <i className="ph ph-storefront text-gray-500 text-base flex-shrink-0"></i>
                  <span className="text-xs text-gray-600 font-medium truncate">
                    Venta de Mostrador (Anónima)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onOpenSelectSocioModal}
                  className="text-xs text-panda-blue font-bold hover:underline flex-shrink-0 flex items-center gap-1"
                >
                  <i className="ph ph-user-plus text-sm"></i>
                  <span>Vincular socio</span>
                </button>
              </>
            )}
          </div>

          {/* Lista de Ítems en Carrito */}
          <div className="p-4 space-y-3 overflow-y-auto no-scrollbar max-h-64 min-h-[140px]">
            {cart.length === 0 ? (
              <div className="text-center text-gray-400 py-8 text-xs italic">
                <i className="ph ph-shopping-bag text-3xl mb-1 text-gray-300 block"></i>
                El ticket está vacío. Haz clic en un producto para agregar.
              </div>
            ) : (
              cart.map((item, index) => {
                const itemTotal = item.price * item.quantity;
                const reachedMax = item.maxStock !== undefined && item.quantity >= item.maxStock;
                return (
                  <div
                    key={`${item.producto_id || item.name}-${index}`}
                    className="flex justify-between items-center py-2.5 border-b border-gray-100 animate-fade-in"
                  >
                    <div className="flex-1 min-w-0 pr-2">
                      <p className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        S/ {item.price.toFixed(2)} c/u
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <div className="flex items-center border border-gray-200 rounded-lg bg-gray-50">
                        <button
                          type="button"
                          onClick={() => onChangeItemQty(index, -1)}
                          className="w-6 h-6 flex items-center justify-center text-xs font-bold text-gray-600 hover:bg-gray-200 rounded-l-lg"
                        >
                          -
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-gray-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={reachedMax}
                          onClick={() => onChangeItemQty(index, 1)}
                          className="w-6 h-6 flex items-center justify-center text-xs font-bold text-gray-600 hover:bg-gray-200 rounded-r-lg disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>
                      <p className="font-bold text-xs sm:text-sm text-gray-900 w-16 text-right">
                        S/ {itemTotal.toFixed(2)}
                      </p>
                      <button
                        type="button"
                        onClick={() => onRemoveFromCart(index)}
                        className="text-gray-400 hover:text-panda-red transition-colors ml-1"
                        title="Eliminar ítem"
                      >
                        <i className="ph ph-trash text-base"></i>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Resumen y Cobro */}
          <div className="p-4 border-t border-gray-100 bg-gray-50 space-y-3">
            <div className="space-y-1.5 text-xs text-gray-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-gray-900">S/ {cartSubtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>I.G.V. (18% Incluido)</span>
                <span className="font-semibold text-gray-900">S/ {cartIgv.toFixed(2)}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-gray-200 flex justify-between items-baseline">
              <span className="text-sm font-bold text-gray-900">Total a Cobrar</span>
              <span className="text-2xl font-black text-panda-blue">
                S/ {cartTotal.toFixed(2)}
              </span>
            </div>

            {/* Métodos de Pago */}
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
                    onClick={() => setPaymentMethod(m.id)}
                    className={`pay-method-btn py-2 rounded-xl text-xs flex flex-col items-center justify-center gap-1 transition-all ${
                      paymentMethod === m.id
                        ? 'active border-2 border-panda-blue bg-blue-50 text-panda-blue font-bold'
                        : 'border border-gray-200 text-gray-600 font-semibold hover:bg-gray-100'
                    }`}
                  >
                    <i className={`ph ${m.icon} text-lg`}></i> {m.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              disabled={procesandoCobro || cart.length === 0}
              onClick={onProcessPayment}
              className="w-full bg-panda-blue hover:bg-panda-blueHover disabled:opacity-50 text-white py-3 rounded-xl font-bold text-sm shadow-md shadow-panda-blue/20 active:scale-[0.98] transition-all flex justify-center items-center gap-2"
            >
              {procesandoCobro ? (
                <>
                  <i className="ph ph-spinner animate-spin text-base"></i>
                  <span>Procesando cobro...</span>
                </>
              ) : (
                <>
                  <i className="ph ph-check-bold text-base"></i>
                  <span>Confirmar Cobro</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
      )}
    </div>
  );
}
