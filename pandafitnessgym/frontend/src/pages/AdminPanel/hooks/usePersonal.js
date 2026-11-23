import { useCallback, useEffect, useState } from 'react';
import api, { getApiErrorMessage } from '../../../services/api';
import { mapDbUserToCard } from '../utils/adminUtils';

export function usePersonal({ triggerToast }) {
  const [personal, setPersonal] = useState([]);
  const [cargandoPersonal, setCargandoPersonal] = useState(false);
  const [filtroRolPersonal, setFiltroRolPersonal] = useState('todos');
  const [busquedaPersonal, setBusquedaPersonal] = useState('');

  const [personalModalOpen, setPersonalModalOpen] = useState(false);
  const [editingPersonalId, setEditingPersonalId] = useState(null);
  const [consultandoDni, setConsultandoDni] = useState(false);
  const [guardandoPersonal, setGuardandoPersonal] = useState(false);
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

    if (!dni.trim() || !nombre.trim() || !apellido.trim() || !email.trim()) {
      triggerToast(
        'Campos incompletos',
        'Por favor completa DNI, nombres, apellidos y correo.',
        'error'
      );
      return;
    }

    if (editingPersonalId === null && !password.trim()) {
      triggerToast(
        'Contraseña requerida',
        'Debes asignar una contraseña para el nuevo usuario.',
        'error'
      );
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
          password: password.trim() || undefined,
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

  const personalFiltrado = personal.filter((staff) => {
    const coincideRol =
      filtroRolPersonal === 'todos' ||
      staff.rol.toLowerCase() === filtroRolPersonal.toLowerCase();

    const term = busquedaPersonal.toLowerCase().trim();
    const coincideTexto =
      !term ||
      `${staff.nombreCompleto} ${staff.dni} ${staff.email} ${staff.rol}`
        .toLowerCase()
        .includes(term);

    return coincideRol && coincideTexto;
  });

  return {
    personal,
    cargandoPersonal,
    filtroRolPersonal,
    setFiltroRolPersonal,
    busquedaPersonal,
    setBusquedaPersonal,
    personalModalOpen,
    setPersonalModalOpen,
    editingPersonalId,
    consultandoDni,
    guardandoPersonal,
    personalForm,
    setPersonalForm,
    detailPersonal,
    setDetailPersonal,
    cargarPersonalDesdeBD,
    openNewPersonalModal,
    openEditPersonalModal,
    handleConsultarDni,
    handlePersonalSubmit,
    personalFiltrado
  };
}

