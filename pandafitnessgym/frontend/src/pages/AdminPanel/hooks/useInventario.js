import { useCallback, useEffect, useState } from 'react';
import api from '../../../services/api';

export function useInventario({ triggerToast }) {
  const [productos, setProductos] = useState([]);
  const [cargandoProductos, setCargandoProductos] = useState(false);
  const [guardandoProducto, setGuardandoProducto] = useState(false);

  const [categorias, setCategorias] = useState([]);
  const [cargandoCategorias, setCargandoCategorias] = useState(false);
  const [guardandoCategoria, setGuardandoCategoria] = useState(false);

  const [inventarioSubTab, setInventarioSubTab] = useState('productos');
  const [filtroCategoriaId, setFiltroCategoriaId] = useState('todas');
  const [soloStockBajo, setSoloStockBajo] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Modales Producto
  const [productoModalOpen, setProductoModalOpen] = useState(false);
  const [editingProductoId, setEditingProductoId] = useState(null);
  const [productoForm, setProductoForm] = useState({
    nombre: '',
    categoria_id: '',
    precio_venta: '',
    stock_actual: '',
    activo: true
  });
  const [deleteTargetProducto, setDeleteTargetProducto] = useState(null);

  // Modales Categoría
  const [categoriaModalOpen, setCategoriaModalOpen] = useState(false);
  const [editingCategoriaId, setEditingCategoriaId] = useState(null);
  const [categoriaForm, setCategoriaForm] = useState({
    nombre: ''
  });
  const [deleteTargetCategoria, setDeleteTargetCategoria] = useState(null);

  const cargarInventarioDesdeBD = useCallback(async () => {
    setCargandoProductos(true);
    try {
      const res = await api.get('/admin/inventario');
      if (res.data?.productos) {
        setProductos(res.data.productos);
      }
    } catch (error) {
      console.error('Error al obtener inventario de la BD:', error);
      if (triggerToast) {
        triggerToast(
          'Error de Inventario',
          error.response?.data?.mensaje || 'No se pudo cargar el inventario.',
          'error'
        );
      }
    } finally {
      setCargandoProductos(false);
    }
  }, [triggerToast]);

  const cargarCategoriasDesdeBD = useCallback(async () => {
    setCargandoCategorias(true);
    try {
      const res = await api.get('/admin/categorias');
      if (res.data?.categorias) {
        setCategorias(res.data.categorias);
      }
    } catch (error) {
      console.error('Error al obtener categorías de la BD:', error);
      if (triggerToast) {
        triggerToast(
          'Error de Categorías',
          error.response?.data?.mensaje || 'No se pudo cargar las categorías.',
          'error'
        );
      }
    } finally {
      setCargandoCategorias(false);
    }
  }, [triggerToast]);

  useEffect(() => {
    cargarInventarioDesdeBD();
    cargarCategoriasDesdeBD();
  }, [cargarInventarioDesdeBD, cargarCategoriasDesdeBD]);

  // Handlers Productos
  const openNewProductoModal = () => {
    setEditingProductoId(null);
    setProductoForm({
      nombre: '',
      categoria_id: categorias[0]?.id ? String(categorias[0].id) : '',
      precio_venta: '',
      stock_actual: '10',
      activo: true
    });
    setProductoModalOpen(true);
  };

  const openEditProductoModal = (prod) => {
    setEditingProductoId(prod.id);
    setProductoForm({
      nombre: prod.nombre || '',
      categoria_id: String(prod.categoria_id || ''),
      precio_venta: String(prod.precio_venta ?? ''),
      stock_actual: String(prod.stock_actual ?? '0'),
      activo: Boolean(prod.activo)
    });
    setProductoModalOpen(true);
  };

  const handleProductoSubmit = async (e) => {
    e.preventDefault();
    const nombre = productoForm.nombre.trim();
    const categoria_id = parseInt(productoForm.categoria_id, 10);
    const precio_venta = parseFloat(productoForm.precio_venta);
    const stock_actual = parseInt(productoForm.stock_actual, 10);
    const activo = Boolean(productoForm.activo);

    if (!nombre) {
      triggerToast('Campo requerido', 'Ingresa el nombre del producto.', 'error');
      return;
    }
    if (!categoria_id || isNaN(categoria_id)) {
      triggerToast('Campo requerido', 'Por favor selecciona una categoría válida.', 'error');
      return;
    }
    if (isNaN(precio_venta) || precio_venta < 0) {
      triggerToast('Precio inválido', 'El precio debe ser un número válido mayor o igual a 0.', 'error');
      return;
    }
    if (isNaN(stock_actual) || stock_actual < 0) {
      triggerToast('Stock inválido', 'El stock no puede ser un número negativo.', 'error');
      return;
    }

    setGuardandoProducto(true);
    try {
      if (editingProductoId !== null) {
        await api.put(`/admin/productos/${editingProductoId}`, {
          categoria_id,
          nombre,
          precio_venta,
          stock_actual,
          activo
        });
        triggerToast('¡Producto Actualizado!', `"${nombre}" fue actualizado con éxito.`);
      } else {
        await api.post('/admin/productos', {
          categoria_id,
          nombre,
          precio_venta,
          stock_actual,
          activo
        });
        triggerToast('¡Producto Creado!', `"${nombre}" fue añadido al inventario.`);
      }
      setProductoModalOpen(false);
      await cargarInventarioDesdeBD();
      await cargarCategoriasDesdeBD();
    } catch (error) {
      console.error('Error al guardar producto:', error);
      triggerToast('Error', error.response?.data?.mensaje || 'No se pudo guardar el producto.', 'error');
    } finally {
      setGuardandoProducto(false);
    }
  };

  const toggleActivoProducto = async (prod) => {
    const nuevoActivo = prod.activo ? 0 : 1;
    try {
      await api.put(`/admin/productos/${prod.id}`, { activo: nuevoActivo });
      setProductos((prev) =>
        prev.map((item) => (item.id === prod.id ? { ...item, activo: nuevoActivo } : item))
      );
      triggerToast(
        nuevoActivo ? 'Producto Activado' : 'Producto Desactivado',
        `"${prod.nombre}" fue ${nuevoActivo ? 'activado' : 'desactivado'}.`
      );
    } catch (error) {
      console.error('Error al cambiar estado del producto:', error);
      triggerToast('Error', error.response?.data?.mensaje || 'No se pudo cambiar el estado.', 'error');
    }
  };

  const confirmDeleteProducto = async () => {
    if (!deleteTargetProducto) return;
    const { id, nombre } = deleteTargetProducto;
    try {
      const res = await api.delete(`/admin/productos/${id}`);
      triggerToast('Producto Eliminado', res.data?.mensaje || `"${nombre}" fue retirado del catálogo.`);
      setDeleteTargetProducto(null);
      await cargarInventarioDesdeBD();
      await cargarCategoriasDesdeBD();
    } catch (error) {
      console.error('Error al eliminar producto:', error);
      triggerToast('Error', error.response?.data?.mensaje || 'No se pudo eliminar el producto.', 'error');
    }
  };

  // Handlers Categorías
  const openNewCategoriaModal = () => {
    setEditingCategoriaId(null);
    setCategoriaForm({ nombre: '' });
    setCategoriaModalOpen(true);
  };

  const openEditCategoriaModal = (cat) => {
    setEditingCategoriaId(cat.id);
    setCategoriaForm({ nombre: cat.nombre });
    setCategoriaModalOpen(true);
  };

  const handleCategoriaSubmit = async (e) => {
    e.preventDefault();
    const nombre = categoriaForm.nombre.trim();
    if (!nombre) {
      triggerToast('Campo requerido', 'Ingresa el nombre de la categoría.', 'error');
      return;
    }
    setGuardandoCategoria(true);
    try {
      if (editingCategoriaId !== null) {
        await api.put(`/admin/categorias/${editingCategoriaId}`, { nombre });
        triggerToast('Categoría Actualizada', `"${nombre}" fue actualizada con éxito.`);
      } else {
        await api.post('/admin/categorias', { nombre });
        triggerToast('Categoría Creada', `"${nombre}" fue añadida al catálogo.`);
      }
      setCategoriaModalOpen(false);
      await cargarCategoriasDesdeBD();
      await cargarInventarioDesdeBD();
    } catch (error) {
      console.error('Error al guardar categoría:', error);
      triggerToast('Error', error.response?.data?.mensaje || 'No se pudo guardar la categoría.', 'error');
    } finally {
      setGuardandoCategoria(false);
    }
  };

  const confirmDeleteCategoria = async () => {
    if (!deleteTargetCategoria) return;
    const { id, nombre } = deleteTargetCategoria;
    try {
      const res = await api.delete(`/admin/categorias/${id}`);
      triggerToast('Categoría Eliminada', res.data?.mensaje || `"${nombre}" fue eliminada.`);
      setDeleteTargetCategoria(null);
      await cargarCategoriasDesdeBD();
    } catch (error) {
      console.error('Error al eliminar categoría:', error);
      triggerToast('Error', error.response?.data?.mensaje || 'No se pudo eliminar la categoría.', 'error');
    }
  };

  const lowStockCount = productos.filter(
    (p) => Boolean(p.activo) && Number(p.stock_actual ?? 0) <= 5
  ).length;

  const filteredProductos = productos.filter((p) => {
    const term = searchTerm.toLowerCase().trim();
    const coincideTexto = !term || `${p.nombre} ${p.categoria || ''}`.toLowerCase().includes(term);
    const coincideCategoria =
      filtroCategoriaId === 'todas' || String(p.categoria_id) === String(filtroCategoriaId);
    const coincideStockBajo = !soloStockBajo || Number(p.stock_actual ?? 0) <= 5;

    return coincideTexto && coincideCategoria && coincideStockBajo;
  });

  const sortedProductos = [...filteredProductos].sort((a, b) => {
    const stockA = Number(a.stock_actual ?? 0);
    const stockB = Number(b.stock_actual ?? 0);
    const isLowA = stockA <= 5;
    const isLowB = stockB <= 5;

    if (isLowA && !isLowB) return -1;
    if (!isLowA && isLowB) return 1;
    if (isLowA && isLowB) {
      return stockA - stockB;
    }
    return b.id - a.id;
  });

  const filteredCategorias = categorias.filter((c) => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;
    return c.nombre.toLowerCase().includes(term);
  });

  return {
    productos,
    cargandoProductos,
    guardandoProducto,
    categorias,
    cargandoCategorias,
    guardandoCategoria,
    inventarioSubTab,
    setInventarioSubTab,
    filtroCategoriaId,
    setFiltroCategoriaId,
    soloStockBajo,
    setSoloStockBajo,
    searchTerm,
    setSearchTerm,
    productoModalOpen,
    setProductoModalOpen,
    editingProductoId,
    productoForm,
    setProductoForm,
    deleteTargetProducto,
    setDeleteTargetProducto,
    categoriaModalOpen,
    setCategoriaModalOpen,
    editingCategoriaId,
    categoriaForm,
    setCategoriaForm,
    deleteTargetCategoria,
    setDeleteTargetCategoria,
    cargarInventarioDesdeBD,
    cargarCategoriasDesdeBD,
    openNewProductoModal,
    openEditProductoModal,
    handleProductoSubmit,
    toggleActivoProducto,
    confirmDeleteProducto,
    openNewCategoriaModal,
    openEditCategoriaModal,
    handleCategoriaSubmit,
    confirmDeleteCategoria,
    lowStockCount,
    filteredProductos,
    sortedProductos,
    filteredCategorias
  };
}

