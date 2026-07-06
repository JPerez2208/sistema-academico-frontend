import API from './api';

export const getAvisosActivos = async () => {
    try {
        const response = await API.get('/avisosinternos/activos');
        return response.data;
    } catch (error) {
        console.error('Error:', error);
        return [];
    }
};

export const getAllAvisos = async () => {
    try {
        const response = await API.get('/avisosinternos');
        return response.data;
    } catch (error) {
        console.error('Error:', error);
        return [];
    }
};

export const createAviso = async (data) => {
    const response = await API.post('/avisosinternos', data);
    return response.data;
};

export const updateAviso = async (id, data) => {
    const response = await API.put(`/avisosinternos/${id}`, data);
    return response.data;
};

export const deleteAviso = async (id) => {
    const response = await API.delete(`/avisosinternos/${id}`);
    return response.data;
};