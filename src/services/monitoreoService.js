import API from './api';

export const getEspacioDisco = async () => {
    const response = await API.get('/monitoreo/espacio');
    return response.data;
};

export const getHistorialEspacio = async (dias = 7) => {
    const response = await API.get(`/monitoreo/espacio/historial?dias=${dias}`);
    return response.data;
};