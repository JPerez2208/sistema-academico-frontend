import API from './api';

export const getCalificaciones = async () => {
    const response = await API.get('/calificacionesactividades');
    return response.data;
};

export const getCalificacion = async (id) => {
    const response = await API.get(`/calificacionesactividades/${id}`);
    return response.data;
};

export const getCalificacionesByActividad = async (idActividad) => {
    const response = await API.get(`/calificacionesactividades/actividad/${idActividad}`);
    return response.data;
};

export const getCalificacionesByEstudiante = async (idEstudiante) => {
    const response = await API.get(`/calificacionesactividades/estudiante/${idEstudiante}`);
    return response.data;
};

export const createCalificacion = async (data) => {
    const response = await API.post('/calificacionesactividades', data);
    return response.data;
};

export const updateCalificacion = async (id, data) => {
    const response = await API.put(`/calificacionesactividades/${id}`, data);
    return response.data;
};

export const deleteCalificacion = async (id) => {
    const response = await API.delete(`/calificacionesactividades/${id}`);
    return response.data;
};