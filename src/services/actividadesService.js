import API from './api';

export const getActividades = async () => {
    const response = await API.get('/actividades');
    return response.data;
};

export const getActividad = async (id) => {
    const response = await API.get(`/actividades/${id}`);
    return response.data;
};

export const getActividadesByClase = async (idClase) => {
    const response = await API.get(`/actividades/clase/${idClase}`);
    return response.data;
};

export const getActividadesByDocente = async (idDocente) => {
    const response = await API.get(`/actividades/docente/${idDocente}`);
    return response.data;
};

export const createActividad = async (data) => {
    const response = await API.post('/actividades', data);
    return response.data;
};

export const updateActividad = async (id, data) => {
    const response = await API.put(`/actividades/${id}`, data);
    return response.data;
};

export const deleteActividad = async (id) => {
    const response = await API.delete(`/actividades/${id}`);
    return response.data;
};