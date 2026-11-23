import { useCallback, useEffect, useState } from 'react';
import api, { getApiErrorMessage } from '../../../services/api';
import { mapDbUserToCard } from '../utils/adminUtils';
import {
  validateEmail,
  validatePassword,
  validatePhone
} from '../utils/personalValidation';

export function usePersonal({ triggerToast }) {
  const [personal, setPersonal] = useState([]);
  const [cargandoPersonal, setCargandoPersonal] = useState(false);
  const [filtroRolPersonal, setFiltroRolPersonal] = useState('todos');
  const [filtroEstadoPersonal, setFiltroEstadoPersonal] = useState('Activo');
  const [busquedaPersonal, setBusquedaPersonal] = useState('');

  const [personalModalOpen, setPersonalModalOpen] = useState(false);
  const [editingPersonalId, setEditingPersonalId] = useState(null);
  const [consultandoDni, setConsultandoDni] = useState(false);
  const [guardandoPersonal, setGuardandoPersonal] = useState(false);
  const [togglingPersonalId, setTogglingPersonalId] = useState(null);
  const [personalForm, setPersonalForm] = useState({
    dni: '',
    nombre: '',
    apellido: '',
    email: '',
    password: '',
    telefono: '',
    rol: 'recepcionista',
    activo: true
  });

  const [detailPersonal, setDetailPersonal] = useState(null);

  const cargarPersonalDesdeBD = useCallback(async () => {
    setCargandoPersonal(true);
    try {
      const res = await api.get('/admin/personal');
      if (res.data?.personal) {
        setPersonal(res.data.personal.map(mapDbUserToCard));
      }
    } catch (error) {
      console.error('Error al obtener personal de la BD:', error);
      if (triggerToast) {
        triggerToast(
          'Error de Base de Datos',
          getApiErrorMessage(error, 'No se pudo cargar la lista de personal.'),
          'error'
        );
      }
    } finally {
      setCargandoPersonal(false);
    }
  }, [triggerToast]);

  useEffect(() => {
    cargarPersonalDesdeBD();
  }, [cargarPersonalDesdeBD]);

  const openNewPersonalModal = () => {
    setEditingPersonalId(null);
    setPersonalForm({
      dni: '',
      nombre: '',
      apellido: '',
      email: '',
      password: '',
      telefono: '',
      rol: 'recepcionista',
      activo: true
    });
    setPersonalModalOpen(true);
  };

  const openEditPersonalModal = (staff) => {
    setDetailPersonal(null);
    setEditingPersonalId(staff.id);
    setPersonalForm({
      dni: staff.dni || '',
      nombre: staff.nombre || '',
      apellido: staff.apellido || '',
      email: staff.email || '',
      password: '',
      telefono: staff.telefono === 'Sin registrar' ? '' : staff.telefono || '',
      rol: String(staff.rol || 'recepcionista').toLowerCase(),
      activo: staff.estado === 'Activo'
    });
    setPersonalModalOpen(true);
  };

  const handleConsultarDni = async () => {
    const dniLimpio = personalForm.dni.trim();
    if (!/^\d{8}$/.test(dniLimpio)) {
      triggerToast(
        'DNI Inválido',
        'Por favor ingresa un número de DNI válido de 8 dígitos.',
        'error'
      );
      return;
    }

    setConsultandoDni(true);
    try {
      const res = await api.get(`/admin/dni/${dniLimpio}`);
      if (res.data?.ok) {
        const { nombres, apellidos } = res.data;
        setPersonalForm((prev) => ({
          ...prev,
          nombre: nombres || prev.nombre,
          apellido: apellidos || prev.apellido
        }));
        triggerToast(
          '¡DNI Encontrado!',
          `Datos autocompletados: ${nombres} ${apellidos}`
        );
      }
    } catch (error) {
      const msg = getApiErrorMessage(
        error,
        'No se pudo consultar el DNI. Verifica el token CONSULTADATOS_TOKEN en el backend.'
      );
      triggerToast('Error al Consultar DNI', msg, 'error');
    } finally {
      setConsultandoDni(false);
    }
  };

  const handlePersonalSubmit = async (e) => {
    e.preventDefault();
    const { dni, nombre, apellido, email, password, telefono, rol, activo } = personalForm;

    if (!/^\d{8}$/.test(dni.trim())) {
      triggerToast('DNI inválido', 'El DNI debe tener exactamente 8 dígitos numéricos.', 'error');
      return;
    }

    if (!nombre.trim() || !apellido.trim()) {
      triggerToast('Campos incompletos', 'Por favor completa nombres y apellidos.', 'error');
      return;
    }

    const emailCheck = validateEmail(email);
    if (!emailCheck.valid) {
      triggerToast('Email inválido', emailCheck.message, 'error');
      return;
    }

    const passwordCheck = validatePassword(password, {
      required: editingPersonalId === null
    });
    if (!passwordCheck.valid) {
      triggerToast('Contraseña inválida', passwordCheck.message, 'error');
      return;
    }

    const phoneCheck = validatePhone(telefono);
    if (!phoneCheck.valid) {
      triggerToast('Teléfono inválido', phoneCheck.message, 'error');
      return;
    }

    setGuardandoPersonal(true);
    try {
      if (editingPersonalId !== null) {
        const res = await api.put(`/admin/personal/${editingPersonalId}`, {
          dni: dni.trim(),
          nombre: nombre.trim(),
          apellido: apellido.trim(),
          email: email.trim(),
          password: password || undefined,
          telefono: telefono.trim(),
          rol,
          activo
        });

        if (res.data?.usuario) {
          const updatedCard = mapDbUserToCard(res.data.usuario);
          setPersonal((prev) =>
            prev.map((item) => (item.id === editingPersonalId ? updatedCard : item))
          );
        } else {
          await cargarPersonalDesdeBD();
        }

        triggerToast(
          '¡Personal Actualizado!',
          `Los datos de ${nombre} ${apellido} se guardaron en la base de datos.`
        );
      } else {
        const res = await api.post('/admin/personal', {
          dni: dni.trim(),
          nombre: nombre.trim(),
          apellido: apellido.trim(),
          email: email.trim(),
          password: password.trim(),
          telefono: telefono.trim(),
          rol,
          activo: true
        });

        if (res.data?.usuario) {
          const newCard = mapDbUserToCard(res.data.usuario);
          setPersonal((prev) => [newCard, ...prev]);
        } else {
          await cargarPersonalDesdeBD();
        }

        triggerToast(
          '¡Usuario Registrado!',
          `${nombre} ${apellido} fue guardado en la base de datos.`
        );
      }

      setPersonalModalOpen(false);
    } catch (error) {
      const msg = getApiErrorMessage(
        error,
        'No se pudo guardar el usuario en la base de datos.'
      );
      triggerToast('Error al Guardar', msg, 'error');
    } finally {
      setGuardandoPersonal(false);
    }
  };

  const handleToggleActivoPersonal = async (staff, currentUserId) => {
    const isProtectedAdmin =
      Number(staff.id) === Number(currentUserId) ||
      Number(staff.rol_id) === 1 ||
      String(staff.rol || '').toLowerCase() === 'administrador';

    if (isProtectedAdmin && staff.estado === 'Activo') {
      triggerToast(
        'Acción no permitida',
        'No está permitido desactivar la cuenta de Administrador.',
        'error'
      );
      return;
    }

    const nuevoEstado = staff.estado !== 'Activo';
    setTogglingPersonalId(staff.id);
    try {
      const res = await api.patch(`/admin/personal/${staff.id}/estado`, {
        activo: nuevoEstado
      });

      if (res.data?.usuario) {
        const updatedCard = mapDbUserToCard(res.data.usuario);
        setPersonal((prev) =>
          prev.map((item) => (item.id === staff.id ? updatedCard : item))
        );
      } else {
        await cargarPersonalDesdeBD();
      }

      triggerToast(
        nuevoEstado ? 'Cuenta Activada' : 'Cuenta Desactivada',
        res.data?.mensaje ||
          `La cuenta de ${staff.nombreCompleto} ahora está ${nuevoEstado ? 'Activa' : 'Inactiva'}.`
      );
    } catch (error) {
      triggerToast(
        'Error al cambiar estado',
        getApiErrorMessage(error, 'No se pudo actualizar el estado de la cuenta.'),
        'error'
      );
    } finally {
      setTogglingPersonalId(null);
    }
  };

  const personalFiltrado = personal.filter((staff) => {
    const coincideRol =
      filtroRolPersonal === 'todos' ||
      staff.rol.toLowerCase() === filtroRolPersonal.toLowerCase();

    const coincideEstado =
      filtroEstadoPersonal === 'todos' ||
      staff.estado.toLowerCase() === filtroEstadoPersonal.toLowerCase();

    const term = busquedaPersonal.toLowerCase().trim();
    const coincideTexto =
      !term ||
      `${staff.nombreCompleto} ${staff.dni} ${staff.email} ${staff.rol}`
        .toLowerCase()
        .includes(term);

    return coincideRol && coincideEstado && coincideTexto;
  });

  return {
    personal,
    cargandoPersonal,
    filtroRolPersonal,
    setFiltroRolPersonal,
    filtroEstadoPersonal,
    setFiltroEstadoPersonal,
    busquedaPersonal,
    setBusquedaPersonal,
    personalModalOpen,
    setPersonalModalOpen,
    editingPersonalId,
    consultandoDni,
    guardandoPersonal,
    togglingPersonalId,
    personalForm,
    setPersonalForm,
    detailPersonal,
    setDetailPersonal,
    cargarPersonalDesdeBD,
    openNewPersonalModal,
    openEditPersonalModal,
    handleConsultarDni,
    handlePersonalSubmit,
    handleToggleActivoPersonal,
    personalFiltrado
  };
}

