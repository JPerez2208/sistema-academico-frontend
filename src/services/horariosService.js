import API from './api';

export const getHorarioEstudiante = async (idEstudiante) => {
    try {
        const response = await API.get(`/horarios/estudiante/${idEstudiante}`);
        return response.data;
    } catch (error) {
        console.error('Error:', error);
        return [];
    }
};

export const getHorarioDocente = async (idDocente) => {
    try {
        const response = await API.get(`/horarios/docente/${idDocente}`);
        return response.data;
    } catch (error) {
        console.error('Error:', error);
        return [];
    }
};

export const getHorarioClase = async (idClase) => {
    try {
        const response = await API.get(`/horarios/clase/${idClase}`);
        return response.data;
    } catch (error) {
        console.error('Error:', error);
        return [];
    }
};
