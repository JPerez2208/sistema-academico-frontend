import API from './api';

export const getRespaldos = async () => {
    const response = await API.get('/respaldos');
    return response.data;
};

export const crearRespaldo = async () => {
    const response = await API.post('/respaldos');
    return response.data;
};

export const deleteRespaldo = async (nombre) => {
    const response = await API.delete(`/respaldos/${nombre}`);
    return response.data;
};