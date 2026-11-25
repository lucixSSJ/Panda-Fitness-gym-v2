import { useCallback, useEffect, useState } from 'react';
import { getApiErrorMessage } from '../../../services/api';
import { ventasService } from '../services/ventas.service';

function getTodayIso() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function getDaysAgoIso(daysAgo) {
    const dt = new Date();
    dt.setDate(dt.getDate() - daysAgo);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

const EMPTY_RESUMEN = {
    totalVentas: 0,
    montoTotal: 0,
    totalEfectivo: 0,
    totalTarjeta: 0,
    totalDigital: 0
};

export function useHistorialVentas({ mode = 'recepcion', refreshSignal = 0, triggerToast }) {
    const isAdmin = mode === 'admin';

    const [ventas, setVentas] = useState([]);
    const [resumen, setResumen] = useState(EMPTY_RESUMEN);
    const [vendedores, setVendedores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedVenta, setSelectedVenta] = useState(null);

    // Filtros según modo
    const [rango, setRango] = useState('hoy'); // solo recepción: 'hoy' | '7dias' | '30dias'
    const [desde, setDesde] = useState(() => (isAdmin ? getDaysAgoIso(6) : ''));
    const [hasta, setHasta] = useState(() => (isAdmin ? getTodayIso() : ''));
    const [metodoPago, setMetodoPago] = useState('todos');
    const [vendedorId, setVendedorId] = useState('todos');

    const cargarHistorial = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = isAdmin
                ? await ventasService.getHistorialAdmin({ desde, hasta, metodoPago, vendedorId })
                : await ventasService.getHistorialRecepcion({ rango, metodoPago });

            setVentas(Array.isArray(data?.ventas) ? data.ventas : []);
            setResumen(data?.resumen || EMPTY_RESUMEN);
            if (Array.isArray(data?.vendedores)) {
                setVendedores(data.vendedores);
            }
        } catch (err) {
            const msg = getApiErrorMessage(err, 'No se pudo cargar el historial de ventas.');
            setError(msg);
            triggerToast?.('Error en Historial', msg, 'error');
        } finally {
            setLoading(false);
        }
    }, [isAdmin, desde, hasta, metodoPago, vendedorId, rango, triggerToast]);

    useEffect(() => {
        cargarHistorial();
    }, [cargarHistorial, refreshSignal]);

    const applyAdminPreset = (preset) => {
        const hoy = getTodayIso();
        if (preset === 'hoy') {
            setDesde(hoy);
            setHasta(hoy);
        } else if (preset === '7dias') {
            setDesde(getDaysAgoIso(6));
            setHasta(hoy);
        } else if (preset === '30dias') {
            setDesde(getDaysAgoIso(29));
            setHasta(hoy);
        } else {
            setDesde('');
            setHasta('');
        }
    };

    const resetFilters = () => {
        setMetodoPago('todos');
        if (isAdmin) {
            setVendedorId('todos');
            setDesde('');
            setHasta('');
        } else {
            setRango('hoy');
        }
    };

    return {
        ventas,
        resumen,
        vendedores,
        loading,
        error,
        selectedVenta,
        setSelectedVenta,
        rango,
        setRango,
        desde,
        setDesde,
        hasta,
        setHasta,
        metodoPago,
        setMetodoPago,
        vendedorId,
        setVendedorId,
        cargarHistorial,
        applyAdminPreset,
        resetFilters
    };
}
