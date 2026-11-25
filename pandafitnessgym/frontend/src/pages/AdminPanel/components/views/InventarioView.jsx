import InventarioProductosTab from './inventario/InventarioProductosTab';
import InventarioCategoriasTab from './inventario/InventarioCategoriasTab';

export default function InventarioView({
  cargarInventarioDesdeBD,
  cargarCategoriasDesdeBD,
  cargandoProductos,
  cargandoCategorias,
  inventarioSubTab,
  setInventarioSubTab,
  openNewProductoModal,
  openNewCategoriaModal,
  productos,
  categorias,
  lowStockCount,
  searchTerm,
  setSearchTerm,
  filtroCategoriaId,
  setFiltroCategoriaId,
  filtroEstadoProducto,
  setFiltroEstadoProducto,
  soloStockBajo,
  setSoloStockBajo,
  sortedProductos,
  openEditProductoModal,
  toggleActivoProducto,
  setDeleteTargetProducto,
  filteredCategorias,
  openEditCategoriaModal,
  setDeleteTargetCategoria
}) {
  return (
    <div className="admin-view space-y-6 block animate-fade-in">
      {/* Encabezado Principal */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-lg font-bold text-gray-900 sm:hidden">
            Control de Inventario
          </h2>
          <p className="text-xs sm:text-sm text-gray-500">
            Supervisión de stock, precios de venta y gestión de categorías de productos del gimnasio.
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => {
              cargarInventarioDesdeBD();
              cargarCategoriasDesdeBD();
            }}
            disabled={cargandoProductos || cargandoCategorias}
            className="p-2.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition-colors shadow-sm"
            title="Recargar inventario y categorías de la BD"
          >
            <i
              className={`ph ph-arrows-clockwise text-base ${cargandoProductos || cargandoCategorias ? 'animate-spin text-panda-blue' : ''
                }`}
            ></i>
          </button>

          {inventarioSubTab === 'productos' ? (
            <button
              onClick={openNewProductoModal}
              className="flex-1 sm:flex-initial bg-panda-blue hover:bg-panda-blueHover text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center shadow-md shadow-panda-blue/20"
            >
              <i className="ph ph-plus font-bold mr-2"></i> Nuevo Producto
            </button>
          ) : (
            <button
              onClick={openNewCategoriaModal}
              className="flex-1 sm:flex-initial bg-panda-blue hover:bg-panda-blueHover text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center shadow-md shadow-panda-blue/20"
            >
              <i className="ph ph-plus font-bold mr-2"></i> Nueva Categoría
            </button>
          )}
        </div>
      </div>

      {/* PESTAÑAS INTERNAS (TABS) */}
      <div className="flex items-center space-x-2 border-b border-gray-200 bg-white px-4 pt-2 rounded-xl shadow-sm">
        <button
          onClick={() => setInventarioSubTab('productos')}
          className={`pb-3.5 px-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${inventarioSubTab === 'productos'
              ? 'border-panda-blue text-panda-blue'
              : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
        >
          <i className="ph ph-package text-lg"></i>
          <span>Catálogo de Productos</span>
          <span
            className={`ml-1 px-2 py-0.5 rounded-full text-xs font-bold ${inventarioSubTab === 'productos'
                ? 'bg-blue-100 text-panda-blue'
                : 'bg-gray-100 text-gray-600'
              }`}
          >
            {productos.length}
          </span>
          {lowStockCount > 0 && (
            <span
              className="px-1.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-800 flex items-center gap-1"
              title={`${lowStockCount} producto(s) con stock bajo o agotados`}
            >
              <i className="ph ph-warning-circle font-bold"></i>
              {lowStockCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setInventarioSubTab('categorias')}
          className={`pb-3.5 px-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${inventarioSubTab === 'categorias'
              ? 'border-panda-blue text-panda-blue'
              : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
        >
          <i className="ph ph-tag text-lg"></i>
          <span>Categorías</span>
          <span
            className={`ml-1 px-2 py-0.5 rounded-full text-xs font-bold ${inventarioSubTab === 'categorias'
                ? 'bg-blue-100 text-panda-blue'
                : 'bg-gray-100 text-gray-600'
              }`}
          >
            {categorias.length}
          </span>
        </button>
      </div>

      {/* CONTENIDO DE PESTAÑA: PRODUCTOS */}
      {inventarioSubTab === 'productos' && (
        <InventarioProductosTab
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          filtroCategoriaId={filtroCategoriaId}
          setFiltroCategoriaId={setFiltroCategoriaId}
          filtroEstadoProducto={filtroEstadoProducto}
          setFiltroEstadoProducto={setFiltroEstadoProducto}
          productos={productos}
          categorias={categorias}
          soloStockBajo={soloStockBajo}
          setSoloStockBajo={setSoloStockBajo}
          lowStockCount={lowStockCount}
          cargandoProductos={cargandoProductos}
          sortedProductos={sortedProductos}
          openEditProductoModal={openEditProductoModal}
          toggleActivoProducto={toggleActivoProducto}
          setDeleteTargetProducto={setDeleteTargetProducto}
        />
      )}

      {/* CONTENIDO DE PESTAÑA: CATEGORÍAS */}
      {inventarioSubTab === 'categorias' && (
        <InventarioCategoriasTab
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          categorias={categorias}
          cargandoCategorias={cargandoCategorias}
          filteredCategorias={filteredCategorias}
          openNewCategoriaModal={openNewCategoriaModal}
          openEditCategoriaModal={openEditCategoriaModal}
          setDeleteTargetCategoria={setDeleteTargetCategoria}
        />
      )}
    </div>
  );
}

