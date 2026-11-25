import { useCallback, useEffect, useState } from 'react';
import api, { getApiErrorMessage } from '../../../services/api';

export function usePlanes({ triggerToast }) {
  const [planes, setPlanes] = useState([]);
  const [cargandoPlanes, setCargandoPlanes] = useState(false);
  const [guardandoPlan, setGuardandoPlan] = useState(false);
  const [togglingPlanId, setTogglingPlanId] = useState(null);
  const [filtroEstadoPlan, setFiltroEstadoPlan] = useState('activos');
  const [busquedaPlan, setBusquedaPlan] = useState('');

  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState(null);
  const [planForm, setPlanForm] = useState({
    nombre: '',
    duracion_dias: '30',
    precio: '',
    descripcion: '',
    activo: true
  });

  const cargarPlanesDesdeBD = useCallback(async () => {
    setCargandoPlanes(true);
    try {
      const res = await api.get('/admin/planes');
      if (res.data?.planes) {
        setPlanes(res.data.planes);
      }
    } catch (error) {
      console.error('Error al obtener planes de la BD:', error);
      if (triggerToast) {
        triggerToast(
          'Error de Base de Datos',
          error.userMessage || getApiErrorMessage(error, 'No se pudo cargar la lista de planes.'),
          'error'
        );
      }
    } finally {
      setCargandoPlanes(false);
    }
  }, [triggerToast]);

  useEffect(() => {
    cargarPlanesDesdeBD();
  }, [cargarPlanesDesdeBD]);

  const openNewPlanModal = () => {
    setEditingPlanId(null);
    setPlanForm({
      nombre: '',
      duracion_dias: '30',
      precio: '',
      descripcion: '',
      activo: true
    });
    setPlanModalOpen(true);
  };

  const openEditPlanModal = (plan) => {
    setEditingPlanId(plan.id);
    setPlanForm({
      nombre: plan.nombre || '',
      duracion_dias: String(plan.duracion_dias ?? 30),
      precio: String(plan.precio ?? ''),
      descripcion: plan.descripcion || '',
      activo: Boolean(plan.activo)
    });
    setPlanModalOpen(true);
  };

  const handlePlanSubmit = async (e) => {
    e.preventDefault();
    const nombre = planForm.nombre.trim();
    const duracion_dias = parseInt(planForm.duracion_dias, 10);
    const precio = parseFloat(planForm.precio);
    const descripcion = planForm.descripcion.trim();
    const activo = Boolean(planForm.activo);

    if (!nombre) {
      triggerToast('Campo requerido', 'Por favor ingresa el nombre del plan.', 'error');
      return;
    }
    if (isNaN(duracion_dias) || duracion_dias <= 0) {
      triggerToast('Duración inválida', 'La duración debe ser un número entero mayor a 0 días.', 'error');
      return;
    }
    if (isNaN(precio) || precio < 0) {
      triggerToast('Precio inválido', 'El precio debe ser un número válido mayor o igual a 0.', 'error');
      return;
    }

    setGuardandoPlan(true);
    try {
      if (editingPlanId !== null) {
        await api.put(`/admin/planes/${editingPlanId}`, {
          nombre,
          duracion_dias,
          precio,
          descripcion,
          activo
        });
        triggerToast('¡Plan Actualizado!', `Los cambios en "${nombre}" se guardaron exitosamente en la base de datos.`);
      } else {
        await api.post('/admin/planes', {
          nombre,
          duracion_dias,
          precio,
          descripcion,
          activo
        });
        triggerToast('¡Plan Creado!', `"${nombre}" se guardó exitosamente en la base de datos.`);
      }
      setPlanModalOpen(false);
      await cargarPlanesDesdeBD();
    } catch (error) {
      console.error('Error al guardar plan en la BD:', error);
      triggerToast(
        'Error al guardar',
        getApiErrorMessage(error, 'No se pudo guardar el plan en la base de datos.'),
        'error'
      );
    } finally {
      setGuardandoPlan(false);
    }
  };

  const handleToggleActivoPlan = async (plan) => {
    const nuevoEstado = !plan.activo;
    setTogglingPlanId(plan.id);
    try {
      await api.put(`/admin/planes/${plan.id}`, {
        activo: nuevoEstado
      });
      setPlanes((prev) =>
        prev.map((p) => (p.id === plan.id ? { ...p, activo: nuevoEstado ? 1 : 0 } : p))
      );
      triggerToast(
        nuevoEstado ? 'Plan Activado' : 'Plan Desactivado',
        `El plan "${plan.nombre}" ahora está ${nuevoEstado ? 'Activo' : 'Inactivo'}.`
      );
    } catch (error) {
      console.error('Error al cambiar estado del plan:', error);
      triggerToast(
        'Error',
        getApiErrorMessage(error, 'No se pudo cambiar el estado del plan.'),
        'error'
      );
    } finally {
      setTogglingPlanId(null);
    }
  };

  const planesFiltrados = planes.filter((plan) => {
    const isActivo = Boolean(plan.activo);
    const coincideEstado =
      filtroEstadoPlan === 'todos' ||
      (filtroEstadoPlan === 'activos' ? isActivo : !isActivo);

    const term = busquedaPlan.toLowerCase().trim();
    const coincideTexto =
      !term ||
      `${plan.nombre || ''} ${plan.descripcion || ''}`.toLowerCase().includes(term);

    return coincideEstado && coincideTexto;
  });

  return {
    planes,
    planesFiltrados,
    filtroEstadoPlan,
    setFiltroEstadoPlan,
    busquedaPlan,
    setBusquedaPlan,
    cargandoPlanes,
    guardandoPlan,
    togglingPlanId,
    planModalOpen,
    setPlanModalOpen,
    editingPlanId,
    planForm,
    setPlanForm,
    cargarPlanesDesdeBD,
    openNewPlanModal,
    openEditPlanModal,
    handlePlanSubmit,
    handleToggleActivoPlan
  };
}

