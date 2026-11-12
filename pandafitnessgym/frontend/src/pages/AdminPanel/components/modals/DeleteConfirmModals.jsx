export default function DeleteConfirmModals({
  deleteTargetCategoria,
  setDeleteTargetCategoria,
  confirmDeleteCategoria,
  deleteTargetProducto,
  setDeleteTargetProducto,
  confirmDeleteProducto
}) {
  return (
    <>
      {/* Modal de Confirmación para Eliminar Categoría */}
      {deleteTargetCategoria && (
        <div
          id="modal-eliminar-categoria"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeleteTargetCategoria(null);
          }}
          className="fixed inset-0 z-50 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-100 flex flex-col transform transition-all">
            <div className="p-6 text-center">
              <div
                className={`w-14 h-14 rounded-full flex items-center justify-center text-3xl mx-auto mb-4 ${(deleteTargetCategoria.total_productos ?? 0) > 0
                    ? 'bg-amber-100 text-amber-600'
                    : 'bg-red-100 text-panda-red'
                  }`}
              >
                <i
                  className={`ph ${(deleteTargetCategoria.total_productos ?? 0) > 0 ? 'ph-warning' : 'ph-trash'
                    }`}
                ></i>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                {(deleteTargetCategoria.total_productos ?? 0) > 0
                  ? 'No se puede eliminar la categoría'
                  : '¿Eliminar Categoría?'}
              </h3>
              {(deleteTargetCategoria.total_productos ?? 0) > 0 ? (
                <p className="text-sm text-gray-600 mb-6">
                  La categoría{' '}
                  <strong className="text-gray-900 font-semibold">
                    &quot;{deleteTargetCategoria.nombre}&quot;
                  </strong>{' '}
                  tiene{' '}
                  <span className="font-bold text-amber-700">
                    {deleteTargetCategoria.total_productos} producto(s)
                  </span>{' '}
                  asignado(s). Para eliminarla, primero debes reasignar o eliminar dichos productos.
                </p>
              ) : (
                <p className="text-sm text-gray-500 mb-6">
                  ¿Estás seguro de que deseas eliminar la categoría{' '}
                  <strong className="text-gray-900 font-semibold">
                    &quot;{deleteTargetCategoria.nombre}&quot;
                  </strong>
                  ? Esta acción no se puede deshacer.
                </p>
              )}
              <div className="flex items-center justify-center space-x-3">
                <button
                  type="button"
                  onClick={() => setDeleteTargetCategoria(null)}
                  className="flex-1 px-4 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 border border-gray-200 transition-colors"
                >
                  {(deleteTargetCategoria.total_productos ?? 0) > 0 ? 'Entendido' : 'Cancelar'}
                </button>
                {(deleteTargetCategoria.total_productos ?? 0) === 0 && (
                  <button
                    type="button"
                    onClick={confirmDeleteCategoria}
                    className="flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold bg-panda-red hover:bg-panda-redHover text-white shadow-md shadow-panda-red/20 transition-all flex items-center justify-center"
                  >
                    <i className="ph ph-trash mr-1.5 font-bold"></i> Eliminar
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Confirmación para Eliminar Producto */}
      {deleteTargetProducto && (
        <div
          id="modal-eliminar-producto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeleteTargetProducto(null);
          }}
          className="fixed inset-0 z-50 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-100 flex flex-col transform transition-all">
            <div className="p-6 text-center">
              <div className="w-14 h-14 rounded-full bg-red-100 text-panda-red flex items-center justify-center text-3xl mx-auto mb-4">
                <i className="ph ph-trash"></i>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">¿Eliminar Producto?</h3>
              <p className="text-sm text-gray-500 mb-6">
                ¿Estás seguro de que deseas eliminar permanentemente{' '}
                <strong className="text-gray-900 font-semibold">
                  {deleteTargetProducto.nombre}
                </strong>{' '}
                del inventario? Si ya tiene ventas asociadas, se desactivará para mantener el registro contable.
              </p>
              <div className="flex items-center justify-center space-x-3">
                <button
                  type="button"
                  onClick={() => setDeleteTargetProducto(null)}
                  className="flex-1 px-4 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 border border-gray-200 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={confirmDeleteProducto}
                  className="flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold bg-panda-red hover:bg-panda-redHover text-white shadow-md shadow-panda-red/20 transition-all flex items-center justify-center"
                >
                  <i className="ph ph-trash mr-1.5 font-bold"></i> Eliminar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

