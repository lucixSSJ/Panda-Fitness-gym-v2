import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

class DniService {
    static async lookup(dni) {
        if (!env.CONSULTADATOS_TOKEN) {
            throw new AppError(
                'CONSULTADATOS_TOKEN no está configurado en el backend.',
                503,
                'DNI_SERVICE_UNCONFIGURED'
            );
        }

        const response = await fetch(`https://api.decolecta.com/v1/reniec/dni?numero=${encodeURIComponent(dni)}`, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${env.CONSULTADATOS_TOKEN}`
            },
            redirect: 'follow'
        });

        const text = await response.text();
        let parsed = {};
        try {
            parsed = JSON.parse(text);
        } catch {
            parsed = { message: text };
        }

        if (!response.ok) {
            throw new AppError(
                parsed.message || parsed.mensaje || 'No se encontraron datos para el DNI ingresado.',
                response.status >= 400 && response.status < 500 ? response.status : 502,
                'DNI_LOOKUP_FAILED'
            );
        }

        const data = parsed.data || parsed;
        const nombres = data.first_name || data.nombres || data.nombre || '';
        const apellidoPaterno =
            data.first_last_name || data.apellido_paterno || data.apellidoPaterno || '';
        const apellidoMaterno =
            data.second_last_name || data.apellido_materno || data.apellidoMaterno || '';
        const apellidos =
            `${apellidoPaterno} ${apellidoMaterno}`.trim() ||
            data.apellidos ||
            data.last_name ||
            '';

        return {
            dni: dni.trim(),
            nombres: nombres.trim(),
            apellidos: apellidos.trim(),
            data
        };
    }
}

export default DniService;
