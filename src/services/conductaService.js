import API from './api';

export const getConductaByEstudiante = async (idEstudiante) => {
    const response = await API.get(`/conducta/estudiante/${idEstudiante}`);
    return response.data;
};

export const getConductaByEstudiantePeriodo = async (idEstudiante, idPeriodo) => {
    const response = await API.get(`/conducta/estudiante/${idEstudiante}/periodo/${idPeriodo}`);
    return response.data;
};

export const createConducta = async (data) => {
    const response = await API.post('/conducta', data);
    return response.data;
};

export const anularFalta = async (id) => {
    const response = await API.put(`/conducta/${id}/anular`);
    return response.data;
};

export const apelarFalta = async (id, data) => {
    const response = await API.put(`/conducta/${id}/apelar`, data);
    return response.data;
};