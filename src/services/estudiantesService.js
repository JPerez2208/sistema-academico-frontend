import API from './api';

export const getEstudiantes = async () => {
    try {
        const response = await API.get('/estudiantes');
        return response.data;
    } catch (error) {
        console.error('Error al obtener estudiantes:', error);
        throw error;
    }
};

export const getEstudiante = async (id) => {
    try {
        const response = await API.get(`/estudiantes/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error al obtener estudiante:', error);
        throw error;
    }
};

export const getEstudianteByCodigo = async (codigo) => {
    try {
        const response = await API.get(`/estudiantes/codigo/${codigo}`);
        return response.data;
    } catch (error) {
        console.error('Error al obtener estudiante por código:', error);
        throw error;
    }
};

export const getEstudiantesByClase = async (idClase) => {
    try {
        const response = await API.get(`/estudiantes/clase/${idClase}`);
        return response.data;
    } catch (error) {
        console.error('Error al obtener estudiantes por clase:', error);
        throw error;
    }
};

export const createEstudiante = async (data) => {
    try {
        const response = await API.post('/estudiantes', data);
        return response.data;
    } catch (error) {
        console.error('Error al crear estudiante:', error);
        throw error;
    }
};

export const updateEstudiante = async (id, data) => {
    try {
        const response = await API.put(`/estudiantes/${id}`, data);
        return response.data;
    } catch (error) {
        console.error('Error al actualizar estudiante:', error);
        throw error;
    }
};

export const deleteEstudiante = async (id) => {
    try {
        const response = await API.delete(`/estudiantes/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error al eliminar estudiante:', error);
        throw error;
    }
};