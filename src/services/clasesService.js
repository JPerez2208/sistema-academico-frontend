import API from './api';

export const getClases = async () => {
    try {
        const response = await API.get('/clases');
        return response.data;
    } catch (error) {
        console.error('Error al obtener clases:', error);
        throw error;
    }
};

export const getClase = async (id) => {
    try {
        const response = await API.get(`/clases/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error al obtener clase:', error);
        throw error;
    }
};

export const getNiveles = async () => {
    try {
        const response = await API.get('/clases/niveles');
        return response.data;
    } catch (error) {
        console.error('Error al obtener niveles:', error);
        throw error;
    }
};

export const getEspecialidades = async () => {
    try {
        const response = await API.get('/clases/especialidades');
        return response.data;
    } catch (error) {
        console.error('Error al obtener especialidades:', error);
        throw error;
    }
};

export const getSecciones = async () => {
    try {
        const response = await API.get('/clases/secciones');
        return response.data;
    } catch (error) {
        console.error('Error al obtener secciones:', error);
        throw error;
    }
};

export const createClase = async (data) => {
    try {
        const response = await API.post('/clases', data);
        return response.data;
    } catch (error) {
        console.error('Error al crear clase:', error);
        throw error;
    }
};

export const updateClase = async (id, data) => {
    try {
        const response = await API.put(`/clases/${id}`, data);
        return response.data;
    } catch (error) {
        console.error('Error al actualizar clase:', error);
        throw error;
    }
};

export const deleteClase = async (id) => {
    try {
        const response = await API.delete(`/clases/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error al eliminar clase:', error);
        throw error;
    }
};