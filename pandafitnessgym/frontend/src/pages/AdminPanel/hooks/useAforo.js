import { useState } from 'react';
import { INITIAL_SOCIOS_EN_SALA } from '../constants/adminConstants';
import { getAforoEstilo } from '../utils/adminUtils';

export function useAforo() {
  const [aforoModalOpen, setAforoModalOpen] = useState(false);
  const [aforoSearch, setAforoSearch] = useState('');
  const [maxCapacidadSketch, setMaxCapacidadSketch] = useState('50');

  const aforoActual = INITIAL_SOCIOS_EN_SALA.length;
  const aforoMax = 50;
  const aforoPorcentaje = aforoMax > 0 ? Math.round((aforoActual / aforoMax) * 100) : 0;
  const aforoLibres = Math.max(0, aforoMax - aforoActual);
  const aforoEstilo = getAforoEstilo(aforoPorcentaje);

  const sociosEnSalaFiltrados = INITIAL_SOCIOS_EN_SALA.filter(
    (s) =>
      s.nombre.toLowerCase().includes(aforoSearch.trim().toLowerCase()) ||
      s.dni.includes(aforoSearch.trim())
  );

  return {
    aforoModalOpen,
    setAforoModalOpen,
    aforoSearch,
    setAforoSearch,
    maxCapacidadSketch,
    setMaxCapacidadSketch,
    aforoActual,
    aforoMax,
    aforoPorcentaje,
    aforoLibres,
    aforoEstilo,
    sociosEnSalaFiltrados
  };
}

