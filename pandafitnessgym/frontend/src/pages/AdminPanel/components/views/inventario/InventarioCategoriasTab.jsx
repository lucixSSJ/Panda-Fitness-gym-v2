export default function InventarioCategoriasTab({
  searchTerm,
  setSearchTerm,
  categorias,
  cargandoCategorias,
  filteredCategorias,
  openNewCategoriaModal,
  openEditCategoriaModal,
  setDeleteTargetCategoria
}) {
  return (
    <div className="space-y-4">
      {/* Barra de Filtros de Categorías */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div className="relative flex-1 max-w-md">
          <i className="ph ph-magnifying-glass absolute left-3 top-2.5 text-gray-400 text-lg"></i>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar categoría..."
            className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg pl-10 p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
          />
        </div>
        <div className="text-xs text-gray-500 font-medium">
          Total: <span className="font-bold text-gray-800">{categorias.length}</span> categorías registradas
        </div>
      </div>

      {/* Tabla de Categorías */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[550px]">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
                <th className="p-4 font-semibold w-24"># ID</th>
                <th className="p-4 font-semibold">Nombre de la Categoría</th>
                <th className="p-4 font-semibold">Productos Asociados</th>
                <th className="p-4 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-gray-100">
              {cargandoCategorias && categorias.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-gray-500">
                    <div className="flex items-center justify-center gap-2">
                      <i className="ph ph-spinner animate-spin text-xl text-panda-blue"></i>
                      <span>Cargando categorías desde la base de datos...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredCategorias.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <i className="ph ph-tag text-3xl text-gray-300"></i>
                      <span>No hay categorías registradas en la base de datos.</span>
                      <button
                        onClick={openNewCategoriaModal}
                        className="text-xs text-panda-blue font-semibold hover:underline"
                      >
                        + Crear la primera categoría
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredCategorias.map((cat) => (
                  <tr key={cat.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-mono text-xs text-gray-400">#{cat.id}</td>
                    <td className="p-4 font-bold text-gray-900">{cat.nombre}</td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold">
                        {cat.total_productos ?? 0} producto
                        {(cat.total_productos ?? 0) !== 1 ? 's' : ''}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => openEditCategoriaModal(cat)}
                          className="p-1.5 text-gray-500 hover:text-panda-blue hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          title="Editar categoría"
                        >
                          <i className="ph ph-pencil-simple text-base"></i>
                        </button>
                        <button
                          onClick={() => setDeleteTargetCategoria(cat)}
                          className="p-1.5 text-gray-400 hover:text-panda-red hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Eliminar categoría"
                        >
                          <i className="ph ph-trash text-base"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

