import API from './api';

export const getReporteNotasEstudiante = async (idEstudiante, anioLectivo) => {
    const response = await API.get(`/reportes/notas-estudiante/${idEstudiante}/${anioLectivo}`);
    return response.data;
};

export const getReporteRendimientoClase = async (idClase, anioLectivo) => {
    const response = await API.get(`/reportes/rendimiento-clase/${idClase}/${anioLectivo}`);
    return response.data;
};

export const getReporteAsistenciasEstudiante = async (idEstudiante, anioLectivo) => {
    const response = await API.get(`/reportes/asistencias-estudiante/${idEstudiante}/${anioLectivo}`);
    return response.data;
};