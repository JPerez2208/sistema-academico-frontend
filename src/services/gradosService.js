import API from './api';

export const getGrados = async () => {
    const response = await API.get('/grados');
    return response.data;
};

export const getGrado = async (id) => {
    const response = await API.get(`/grados/${id}`);
    return response.data;
};

export const getGradosByNivel = async (idNivel) => {
    const response = await API.get(`/grados/nivel/${idNivel}`);
    return response.data;
};

export const createGrado = async (data) => {
    const response = await API.post('/grados', data);
    return response.data;
};

export const updateGrado = async (id, data) => {
    const response = await API.put(`/grados/${id}`, data);
    return response.data;
};

export const deleteGrado = async (id) => {
    const response = await API.delete(`/grados/${id}`);
    return response.data;
};