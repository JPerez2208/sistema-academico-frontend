import API from './api';

export const getDocentes = async () => {
    try {
        const response = await API.get('/docentes');
        return response.data;
    } catch (error) {
        console.error('Error al obtener docentes:', error);
        throw error;
    }
};

export const getDocente = async (id) => {
    try {
        const response = await API.get(`/docentes/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error al obtener docente:', error);
        throw error;
    }
};

export const createDocente = async (data) => {
    try {
        const response = await API.post('/docentes', data);
        return response.data;
    } catch (error) {
        console.error('Error al crear docente:', error);
        throw error;
    }
};

export const updateDocente = async (id, data) => {
    try {
        const response = await API.put(`/docentes/${id}`, data);
        return response.data;
    } catch (error) {
        console.error('Error al actualizar docente:', error);
        throw error;
    }
};

export const deleteDocente = async (id) => {
    try {
        const response = await API.delete(`/docentes/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error al eliminar docente:', error);
        throw error;
    }
};

export const getMateriasByDocente = async (idDocente, anioLectivo) => {
    try {
        const response = await API.get(`/docentes/${idDocente}/materias/${anioLectivo}`);
        return response.data;
    } catch (error) {
        console.error('Error al obtener materias del docente:', error);
        throw error;
    }
};

export const getClasesByDocente = async (idDocente, anioLectivo) => {
    try {
        const response = await API.get(`/docentes/${idDocente}/clases/${anioLectivo}`);
        return response.data;
    } catch (error) {
        console.error('Error al obtener clases del docente:', error);
        throw error;
    }
};