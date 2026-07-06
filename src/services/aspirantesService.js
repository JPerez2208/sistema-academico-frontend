import API from './api';

export const getAspirantes = async () => {
    try {
        const response = await API.get('/aspirantes');
        return response.data;
    } catch (error) {
        console.error('Error al obtener aspirantes:', error);
        throw error;
    }
};

export const getAspirante = async (id) => {
    try {
        const response = await API.get(`/aspirantes/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error al obtener aspirante:', error);
        throw error;
    }
};

export const createAspirante = async (data) => {
    try {
        // Si es FormData, lo enviamos como multipart/form-data
        const headers = data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {};
        const response = await API.post('/aspirantes', data, { headers });
        return response.data;
    } catch (error) {
        console.error('Error al crear aspirante:', error);
        throw error;
    }
};

export const updateAspirante = async (id, data) => {
    try {
        const response = await API.put(`/aspirantes/${id}`, data);
        return response.data;
    } catch (error) {
        console.error('Error al actualizar aspirante:', error);
        throw error;
    }
};

export const deleteAspirante = async (id) => {
    try {
        const response = await API.delete(`/aspirantes/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error al eliminar aspirante:', error);
        throw error;
    }
};

export const registrarNotaExamen = async (data) => {
    try {
        const response = await API.post('/aspirantes/sp_registrar_nota_examen', data);
        return response.data;
    } catch (error) {
        console.error('Error al registrar nota:', error);
        throw error;
    }
};

export const registrarEstudiante = async (data) => {
    try {
        const response = await API.put('/aspirantes/registrar-estudiante', data);
        return response.data;
    } catch (error) {
        console.error('Error al registrar estudiante:', error);
        throw error;
    }
};

export const rechazarAspirante = async (id, data) => {
    try {
        const response = await API.put(`/aspirantes/rechazar/${id}`, data);
        return response.data;
    } catch (error) {
        console.error('Error al rechazar aspirante:', error);
        throw error;
    }
};

export const ponerEnEspera = async (id, data) => {
    try {
        const response = await API.put(`/aspirantes/espera/${id}`, data);
        return response.data;
    } catch (error) {
        console.error('Error al poner en espera:', error);
        throw error;
    }
};

export const getCupos = async () => {
    try {
        const response = await API.get('/aspirantes/cupos');
        return response.data;
    } catch (error) {
        console.error('Error al obtener cupos:', error);
        throw error;
    }
};

export const createCupo = async (data) => {
    try {
        const response = await API.post('/aspirantes/cupos', data);
        return response.data;
    } catch (error) {
        console.error('Error al crear cupo:', error);
        throw error;
    }
};

export const updateCupo = async (id, data) => {
    try {
        const response = await API.put(`/aspirantes/cupos/${id}`, data);
        return response.data;
    } catch (error) {
        console.error('Error al actualizar cupo:', error);
        throw error;
    }
};

export const deleteCupo = async (id) => {
    try {
        const response = await API.delete(`/aspirantes/cupos/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error al eliminar cupo:', error);
        throw error;
    }
};