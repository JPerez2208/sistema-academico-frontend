import API from './api';

export const getInscripciones = async () => {
    const response = await API.get('/inscripciones');
    return response.data;
};

export const getInscripcion = async (id) => {
    const response = await API.get(`/inscripciones/${id}`);
    return response.data;
};

export const getInscripcionesByEstudiante = async (idEstudiante) => {
    const response = await API.get(`/inscripciones/estudiante/${idEstudiante}`);
    return response.data;
};

export const getInscripcionesByClaseAnio = async (idClase, anio) => {
    const response = await API.get(`/inscripciones/clase/${idClase}/anio/${anio}`);
    return response.data;
};

export const createInscripcion = async (data) => {
    const response = await API.post('/inscripciones', data);
    return response.data;
};

export const updateEstadoInscripcion = async (id, data) => {
    const response = await API.put(`/inscripciones/${id}/estado`, data);
    return response.data;
};