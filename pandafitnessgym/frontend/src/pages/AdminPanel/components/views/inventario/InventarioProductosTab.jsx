import { useState } from 'react';

export default function InventarioProductosTab({
  searchTerm,
  setSearchTerm,
  filtroCategoriaId,
  setFiltroCategoriaId,
  filtroEstadoProducto,
  setFiltroEstadoProducto,
  productos,
  categorias,
  soloStockBajo,
  setSoloStockBajo,
  lowStockCount,
  cargandoProductos,
  sortedProductos,
  openEditProductoModal,
  toggleActivoProducto,
  setDeleteTargetProducto
}) {
  const [previewProducto, setPreviewProducto] = useState(null);

  return (
    <div className="space-y-4">
      {/* Barra de Filtros y Búsqueda */}
      <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-3 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div className="relative flex-1 max-w-md">
          <i className="ph ph-magnifying-glass absolute left-3 top-2.5 text-gray-400 text-lg"></i>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar producto o categoría..."
            className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg pl-10 p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Filtro por Estado (Activos por defecto) */}
          <div className="inline-flex items-center bg-gray-100 p-1 rounded-lg">
            {[
              { value: 'activos', label: 'Activos' },
              { value: 'inactivos', label: 'Inactivos' },
              { value: 'todos', label: 'Todos' }
            ].map((opt) => {
              const selected = filtroEstadoProducto === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setFiltroEstadoProducto(opt.value)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    selected
                      ? opt.value === 'inactivos'
                        ? 'bg-gray-700 text-white shadow-sm'
                        : 'bg-panda-blue text-white shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Filtro por Categoría */}
          <select
            value={filtroCategoriaId}
            onChange={(e) => setFiltroCategoriaId(e.target.value)}
            className="bg-gray-50 border border-gray-200 text-gray-800 text-xs sm:text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all cursor-pointer font-medium"
          >
            <option value="todas">Todas las categorías ({productos.length})</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>

          {/* Botón Filtro Rápido Stock Bajo */}
          <button
            onClick={() => setSoloStockBajo(!soloStockBajo)}
            className={`px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all border cursor-pointer ${soloStockBajo
                ? 'bg-amber-600 text-white border-amber-700 shadow-sm'
                : lowStockCount > 0
                  ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                  : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
              }`}
          >
            <i className="ph ph-warning text-sm"></i>
            <span>
              {soloStockBajo
                ? 'Filtrando: Solo Stock Bajo'
                : `Stock Bajo / Agotado (${lowStockCount})`}
            </span>
          </button>
        </div>
      </div>

      {/* Banner informativo si hay productos con stock crítico */}
      {lowStockCount > 0 && !soloStockBajo && (
        <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3 px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-900 shadow-sm">
          <div className="flex items-center gap-2">
            <i className="ph ph-warning-circle text-amber-700 text-lg flex-shrink-0"></i>
            <span>
              <strong>Prioridad de inventario:</strong> Los productos con{' '}
              <strong>Stock Bajo o Agotados</strong> se ordenan automáticamente al{' '}
              <strong>inicio de la tabla</strong> para facilitar su reposición.
            </span>
          </div>
          <button
            onClick={() => setSoloStockBajo(true)}
            className="text-amber-800 underline font-bold hover:text-amber-950 whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            Ver solo stock crítico
          </button>
        </div>
      )}

      {/* Tabla de Productos */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[720px]">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
                <th className="p-4 font-semibold">Producto</th>
                <th className="p-4 font-semibold">Categoría</th>
                <th className="p-4 font-semibold">Precio Venta</th>
                <th className="p-4 font-semibold">Stock / Nivel</th>
                <th className="p-4 font-semibold">Estado</th>
                <th className="p-4 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-gray-100">
              {cargandoProductos && productos.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-500">
                    <div className="flex items-center justify-center gap-2">
                      <i className="ph ph-spinner animate-spin text-xl text-panda-blue"></i>
                      <span>Cargando productos desde la base de datos...</span>
                    </div>
                  </td>
                </tr>
              ) : sortedProductos.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <i className="ph ph-package text-3xl text-gray-300"></i>
                      <span>No se encontraron productos con los filtros aplicados.</span>
                      {soloStockBajo && (
                        <button
                          onClick={() => setSoloStockBajo(false)}
                          className="text-xs text-panda-blue font-semibold hover:underline"
                        >
                          Quitar filtro de stock bajo
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                sortedProductos.map((prod) => {
                  const stockNum = Number(prod.stock_actual ?? 0);
                  const isAgotado = stockNum === 0;
                  const isStockBajo = stockNum > 0 && stockNum <= 5;
                  const isActivo = Boolean(prod.activo);

                  // Nivel visual de barra
                  const maxReferencia = 50;
                  const percent = Math.min(
                    100,
                    Math.max(5, Math.round((stockNum / maxReferencia) * 100))
                  );

                  let barColor = 'bg-green-500';
                  let rowClass = 'hover:bg-gray-50/80 transition-colors';

                  if (!isActivo) {
                    rowClass += ' opacity-60 bg-gray-50/40';
                  } else if (isAgotado) {
                    barColor = 'bg-red-500';
                    rowClass += ' bg-red-50/30 border-l-4 border-l-red-500';
                  } else if (isStockBajo) {
                    barColor = 'bg-amber-500';
                    rowClass += ' bg-amber-50/30 border-l-4 border-l-amber-500';
                  }

                  return (
                    <tr key={prod.id} className={rowClass}>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {prod.imagen_url ? (
                            <button
                              type="button"
                              onClick={() => setPreviewProducto(prod)}
                              className="w-11 h-11 rounded-xl overflow-hidden border border-gray-200 bg-gray-50 flex-shrink-0 hover:ring-2 hover:ring-panda-blue/40 transition-all cursor-pointer"
                              title={`Ver imagen de ${prod.nombre}`}
                            >
                              <img
                                src={prod.imagen_url}
                                alt={prod.nombre}
                                loading="lazy"
                                className="w-full h-full object-cover"
                              />
                            </button>
                          ) : (
                            <div
                              className="w-11 h-11 rounded-xl border border-gray-200 bg-gray-50 text-gray-300 flex items-center justify-center flex-shrink-0"
                              title="Sin imagen asignada"
                            >
                              <i className="ph ph-package text-xl"></i>
                            </div>
                          )}

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              {isAgotado && (
                                <span
                                  className="p-0.5 rounded bg-red-100 text-red-700 text-xs font-bold flex-shrink-0"
                                  title="Producto agotado"
                                >
                                  <i className="ph ph-warning-octagon"></i>
                                </span>
                              )}
                              {isStockBajo && (
                                <span
                                  className="p-0.5 rounded bg-amber-100 text-amber-800 text-xs font-bold flex-shrink-0"
                                  title="Stock bajo"
                                >
                                  <i className="ph ph-warning"></i>
                                </span>
                              )}
                              <p className="font-bold text-gray-900 truncate">{prod.nombre}</p>
                            </div>
                            <p className="text-[11px] text-gray-400">ID #{prod.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 bg-blue-50 text-panda-blue rounded-lg text-xs font-semibold">
                          {prod.categoria || 'Sin categoría'}
                        </span>
                      </td>
                      <td className="p-4 font-semibold text-gray-900">
                        S/ {Number(prod.precio_venta || 0).toFixed(2)}
                      </td>
                      <td className="p-4 min-w-[170px]">
                        <div className="flex items-center justify-between mb-1.5">
                          {isAgotado ? (
                            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700 flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                              0 uds (Agotado)
                            </span>
                          ) : isStockBajo ? (
                            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                              {stockNum} uds (Stock Bajo)
                            </span>
                          ) : (
                            <span className="text-xs font-semibold text-gray-700">
                              {stockNum} uds
                            </span>
                          )}
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                          <div
                            className={`${barColor} h-1.5 rounded-full transition-all`}
                            style={{ width: `${percent}%` }}
                          ></div>
                        </div>
                      </td>
                      <td className="p-4">
                        {isActivo ? (
                          <span className="inline-flex items-center px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5"></span>
                            Activo
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-1 bg-gray-200 text-gray-600 rounded-full text-xs font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-gray-400 mr-1.5"></span>
                            Inactivo
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          {/* Botón Editar */}
                          <button
                            onClick={() => openEditProductoModal(prod)}
                            className="p-1.5 text-gray-500 hover:text-panda-blue hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                            title="Editar producto"
                          >
                            <i className="ph ph-pencil-simple text-base"></i>
                          </button>

                          {/* Botón Activar / Desactivar */}
                          <button
                            onClick={() => toggleActivoProducto(prod)}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${isActivo
                                ? 'text-gray-400 hover:text-amber-600 hover:bg-amber-50'
                                : 'text-green-600 hover:text-green-700 hover:bg-green-50'
                              }`}
                            title={isActivo ? 'Desactivar producto' : 'Activar producto'}
                          >
                            <i
                              className={`ph ${isActivo ? 'ph-power' : 'ph-check-circle'
                                } text-base`}
                            ></i>
                          </button>

                          {/* Botón Eliminar */}
                          <button
                            onClick={() => setDeleteTargetProducto(prod)}
                            className="p-1.5 text-gray-400 hover:text-panda-red hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Eliminar producto"
                          >
                            <i className="ph ph-trash text-base"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Vista Ampliada de Imagen */}
      {previewProducto && (
        <div
          onClick={() => setPreviewProducto(null)}
          className="fixed inset-0 z-50 bg-gray-900/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-100"
          >
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-sm font-bold text-gray-900 truncate">
                  {previewProducto.nombre}
                </p>
                <p className="text-xs text-gray-500">
                  S/ {Number(previewProducto.precio_venta || 0).toFixed(2)} ·{' '}
                  {previewProducto.categoria || 'Sin categoría'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewProducto(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                aria-label="Cerrar vista previa"
              >
                <i className="ph ph-x text-lg"></i>
              </button>
            </div>
            <div className="bg-gray-50 p-4 flex items-center justify-center">
              <img
                src={previewProducto.imagen_url}
                alt={previewProducto.nombre}
                className="max-h-80 w-auto rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

