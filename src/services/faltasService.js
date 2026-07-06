import API from './api';

export const getFaltas = async () => {
    const response = await API.get('/faltas');
    return response.data;
};

export const getFalta = async (id) => {
    const response = await API.get(`/faltas/${id}`);
    return response.data;
};

export const getFaltasByEstudiante = async (idEstudiante) => {
    const response = await API.get(`/faltas/estudiante/${idEstudiante}`);
    return response.data;
};

export const getResumenFaltas = async (idEstudiante) => {
    const response = await API.get(`/faltas/resumen/estudiante/${idEstudiante}`);
    return response.data;
};

export const updateEstadoFalta = async (id, data) => {
    const response = await API.put(`/faltas/${id}/estado`, data);
    return response.data;
};