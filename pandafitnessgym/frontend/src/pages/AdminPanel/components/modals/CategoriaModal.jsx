export default function CategoriaModal({
  categoriaModalOpen,
  setCategoriaModalOpen,
  editingCategoriaId,
  categoriaForm,
  setCategoriaForm,
  handleCategoriaSubmit,
  guardandoCategoria
}) {
  if (!categoriaModalOpen) return null;

  return (
    <div
      id="modal-categoria"
      onClick={(e) => {
        if (e.target === e.currentTarget && !guardandoCategoria) setCategoriaModalOpen(false);
      }}
      className="fixed inset-0 z-50 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-100 flex flex-col transform transition-all">
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-panda-blue flex items-center justify-center text-xl font-bold flex-shrink-0">
              <i className="ph ph-tag"></i>
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900">
                {editingCategoriaId !== null ? 'Editar Categoría' : 'Nueva Categoría'}
              </h3>
              <p className="text-xs text-gray-500">
                {editingCategoriaId !== null
                  ? `Modificando categoría: ${categoriaForm.nombre}`
                  : 'Crea una nueva clasificación para tus productos'}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={guardandoCategoria}
            onClick={() => setCategoriaModalOpen(false)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-50"
            aria-label="Cerrar modal"
          >
            <i className="ph ph-x text-xl"></i>
          </button>
        </div>

        <form onSubmit={handleCategoriaSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
              Nombre de la Categoría <span className="text-panda-red">*</span>
            </label>
            <input
              type="text"
              required
              value={categoriaForm.nombre}
              onChange={(e) => setCategoriaForm({ ...categoriaForm, nombre: e.target.value })}
              placeholder="Ej. Suplementos, Bebidas, Ropa..."
              className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
            />
          </div>

          <div className="pt-4 border-t border-gray-100 flex items-center justify-end space-x-3">
            <button
              type="button"
              disabled={guardandoCategoria}
              onClick={() => setCategoriaModalOpen(false)}
              className="px-4 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardandoCategoria}
              className="bg-panda-blue hover:bg-panda-blueHover disabled:opacity-60 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center shadow-md shadow-panda-blue/20"
            >
              {guardandoCategoria ? (
                <>
                  <i className="ph ph-spinner animate-spin font-bold mr-2"></i>
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <i className="ph ph-check font-bold mr-2"></i>
                  <span>
                    {editingCategoriaId !== null ? 'Guardar Cambios' : 'Crear Categoría'}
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

