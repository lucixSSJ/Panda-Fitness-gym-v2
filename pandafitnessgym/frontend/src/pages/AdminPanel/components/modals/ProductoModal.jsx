import { useRef } from 'react';

export default function ProductoModal({
  productoModalOpen,
  setProductoModalOpen,
  editingProductoId,
  productoForm,
  setProductoForm,
  productoImagenFile,
  productoImagenPreview,
  handleSelectProductoImagen,
  handleRemoveProductoImagen,
  categorias,
  openNewCategoriaModal,
  handleProductoSubmit,
  guardandoProducto
}) {
  const fileInputRef = useRef(null);

  if (!productoModalOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      handleSelectProductoImagen(file);
    }
    e.target.value = '';
  };

  return (
    <div
      id="modal-producto"
      onClick={(e) => {
        if (e.target === e.currentTarget && !guardandoProducto) setProductoModalOpen(false);
      }}
      className="fixed inset-0 z-50 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-100 flex flex-col max-h-[90vh] transform transition-all">
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-panda-blue flex items-center justify-center text-xl font-bold flex-shrink-0">
              <i className="ph ph-package"></i>
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900">
                {editingProductoId !== null ? 'Editar Producto' : 'Agregar Nuevo Producto'}
              </h3>
              <p className="text-xs text-gray-500">
                {editingProductoId !== null
                  ? `Modificando en base de datos: ${productoForm.nombre}`
                  : 'Registra un nuevo producto en el catálogo de inventario'}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={guardandoProducto}
            onClick={() => setProductoModalOpen(false)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-50"
            aria-label="Cerrar modal"
          >
            <i className="ph ph-x text-xl"></i>
          </button>
        </div>

        <form
          onSubmit={handleProductoSubmit}
          className="overflow-y-auto p-6 space-y-4 no-scrollbar"
        >
          {/* Sección Imagen del Producto */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
              Imagen del Producto <span className="text-gray-400 font-normal normal-case">(opcional)</span>
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="flex items-center gap-4 p-3 rounded-xl bg-gray-50 border border-dashed border-gray-300">
              <div className="w-20 h-20 p-1.5 rounded-xl bg-white border border-gray-200 overflow-hidden flex items-center justify-center flex-shrink-0 shadow-xs">
                {productoImagenPreview ? (
                  <img
                    src={productoImagenPreview}
                    alt={productoForm.nombre || 'Vista previa del producto'}
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <i className="ph ph-image text-3xl text-gray-300"></i>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-gray-800 truncate">
                  {productoImagenFile
                    ? productoImagenFile.name
                    : productoImagenPreview
                      ? 'Imagen actual en catálogo'
                      : 'Sin imagen seleccionada'}
                </p>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  JPG, PNG, WEBP o AVIF · Máx. 3 MB
                </p>

                <div className="flex flex-wrap items-center gap-2 mt-2.5">
                  <button
                    type="button"
                    disabled={guardandoProducto}
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-lg bg-white hover:bg-blue-50 text-panda-blue border border-blue-200 text-xs font-semibold transition-colors inline-flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <i className="ph ph-upload-simple text-sm"></i>
                    <span>{productoImagenPreview ? 'Cambiar foto' : 'Subir foto'}</span>
                  </button>

                  {productoImagenPreview && (
                    <button
                      type="button"
                      disabled={guardandoProducto}
                      onClick={handleRemoveProductoImagen}
                      className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-red-50 text-panda-red border border-red-200 text-xs font-semibold transition-colors inline-flex items-center gap-1 disabled:opacity-50"
                    >
                      <i className="ph ph-trash text-sm"></i>
                      <span>Quitar</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
              Nombre del Producto <span className="text-panda-red">*</span>
            </label>
            <input
              type="text"
              required
              value={productoForm.nombre}
              onChange={(e) => setProductoForm({ ...productoForm, nombre: e.target.value })}
              placeholder="Ej. Proteína Whey 2kg, BCAA 500g"
              className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Categoría <span className="text-panda-red">*</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setProductoModalOpen(false);
                  openNewCategoriaModal();
                }}
                className="text-xs text-panda-blue hover:underline font-semibold"
              >
                + Nueva Categoría
              </button>
            </div>
            <select
              required
              value={productoForm.categoria_id}
              onChange={(e) =>
                setProductoForm({ ...productoForm, categoria_id: e.target.value })
              }
              className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all cursor-pointer"
            >
              <option value="">-- Selecciona una categoría --</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                Precio de Venta (S/) <span className="text-panda-red">*</span>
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
                  value={productoForm.precio_venta}
                  onChange={(e) =>
                    setProductoForm({ ...productoForm, precio_venta: e.target.value })
                  }
                  placeholder="180.00"
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg pl-8 p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                Stock Actual <span className="text-panda-red">*</span>
              </label>
              <input
                type="number"
                min="0"
                step="1"
                required
                value={productoForm.stock_actual}
                onChange={(e) =>
                  setProductoForm({ ...productoForm, stock_actual: e.target.value })
                }
                placeholder="25"
                className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
              />
              <p className="text-[11px] text-gray-400 mt-1">
                Valores &le; 5 se marcarán como &quot;Stock Bajo&quot;.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
              Estado
            </label>
            <select
              value={productoForm.activo ? '1' : '0'}
              onChange={(e) =>
                setProductoForm({ ...productoForm, activo: e.target.value === '1' })
              }
              className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all cursor-pointer"
            >
              <option value="1">Activo (Disponible para venta en recepción)</option>
              <option value="0">Inactivo (Oculto en catálogo POS)</option>
            </select>
          </div>

          <div className="pt-4 border-t border-gray-100 flex items-center justify-end space-x-3">
            <button
              type="button"
              disabled={guardandoProducto}
              onClick={() => setProductoModalOpen(false)}
              className="px-4 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardandoProducto}
              className="bg-panda-blue hover:bg-panda-blueHover disabled:opacity-60 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center shadow-md shadow-panda-blue/20"
            >
              {guardandoProducto ? (
                <>
                  <i className="ph ph-spinner animate-spin font-bold mr-2"></i>
                  <span>{productoImagenFile ? 'Subiendo y guardando...' : 'Guardando...'}</span>
                </>
              ) : (
                <>
                  <i className="ph ph-check font-bold mr-2"></i>
                  <span>
                    {editingProductoId !== null ? 'Guardar Cambios' : 'Guardar Producto'}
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
