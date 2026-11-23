import { socioService } from '../services/socio.service.js';
import { sendSuccess } from '../utils/response.js';

export const getResumenSocio = async (req, res, next) => {
    try {
        const data = await socioService.getResumen(req.user.id);
        return sendSuccess(res, data);
    } catch (error) {
        return next(error);
    }
};

export const getRutinaSocio = async (req, res, next) => {
    try {
        const data = await socioService.getRutina(req.user.id);
        return sendSuccess(res, data);
    } catch (error) {
        return next(error);
    }
};

export const getClasesSocio = async (req, res, next) => {
    try {
        const fecha = req.validatedQuery?.fecha || req.query?.fecha;
        const data = await socioService.getClases(req.user.id, fecha);
        return sendSuccess(res, data);
    } catch (error) {
        return next(error);
    }
};

export const reservarClaseSocio = async (req, res, next) => {
    try {
        const data = await socioService.reservarClase(req.user.id, req.body);
        return sendSuccess(res, data, 201);
    } catch (error) {
        return next(error);
    }
};

export const cancelarReservaSocio = async (req, res, next) => {
    try {
        const data = await socioService.cancelarReserva(req.user.id, req.params.id);
        return sendSuccess(res, data);
    } catch (error) {
        return next(error);
    }
};

export const getProgresoSocio = async (req, res, next) => {
    try {
        const data = await socioService.getProgreso(req.user.id);
        return sendSuccess(res, data);
    } catch (error) {
        return next(error);
    }
};

export const getFinanzasSocio = async (req, res, next) => {
    try {
        const data = await socioService.getFinanzas(req.user.id);
        return sendSuccess(res, data);
    } catch (error) {
        return next(error);
    }
};
