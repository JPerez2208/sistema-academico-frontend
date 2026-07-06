import API from './api';

export const getAsistenciasByEstudiante = async (idEstudiante, anioLectivo) => {
    try {
        const response = await API.get(`/asistencias/estudiante/${idEstudiante}/${anioLectivo}`);
        return response.data;
    } catch (error) {
        console.error('Error:', error);
        return [];
    }
};

export const getAsistenciasClase = async (idClase, fecha) => {
    try {
        const response = await API.get(`/asistencias/clase/${idClase}/${fecha}`);
        return response.data;
    } catch (error) {
        console.error('Error:', error);
        return [];
    }
};

export const registrarAsistencia = async (asistencia) => {
    const response = await API.post('/asistencias', asistencia);
    return response.data;
};

export const justificarAsistencia = async (idAsistencia, justificacion) => {
    const response = await API.post(`/asistencias/justificar/${idAsistencia}`, justificacion);
    return response.data;
};

export const getConfiguracionAsistencias = async () => {
    const response = await API.get('/asistencias/configuracion');
    return response.data;
};

export const updateConfiguracionAsistencias = async (config) => {
    const response = await API.put('/asistencias/configuracion', config);
    return response.data;
};