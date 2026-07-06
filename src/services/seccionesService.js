import API from './api';

export const getSecciones = async () => {
    const response = await API.get('/secciones');
    return response.data;
};

export const getSeccion = async (id) => {
    const response = await API.get(`/secciones/${id}`);
    return response.data;
};

export const createSeccion = async (data) => {
    const response = await API.post('/secciones', data);
    return response.data;
};

export const updateSeccion = async (id, data) => {
    const response = await API.put(`/secciones/${id}`, data);
    return response.data;
};

export const deleteSeccion = async (id) => {
    const response = await API.delete(`/secciones/${id}`);
    return response.data;
};