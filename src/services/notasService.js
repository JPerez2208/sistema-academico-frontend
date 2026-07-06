import API from './api';

export const getNotasFinales = async (anioLectivo) => {
    const response = await API.get(`/notas/finales/${anioLectivo}`);
    return response.data;
};

export const getNotasByEstudiante = async (idEstudiante, anioLectivo) => {
    const response = await API.get(`/notas/estudiante/${idEstudiante}/${anioLectivo}`);
    return response.data;
};

export const getNotasByPeriodos = async (idEstudiante, idMateria) => {
    const response = await API.get(`/notas/periodos/${idEstudiante}/${idMateria}`);
    return response.data;
};

export const getActividades = async (idClase, idMateria) => {
    const response = await API.get(`/notas/actividades/${idClase}/${idMateria}`);
    return response.data;
};

export const registrarCalificacion = async (data) => {
    const response = await API.post('/notas/calificaciones', data);
    return response.data;
};

export const actualizarResultadosPeriodos = async () => {
    const response = await API.post('/notas/actualizar-resultados-periodos');
    return response.data;
};

export const actualizarResultadosFinales = async () => {
    const response = await API.post('/notas/actualizar-resultados-finales');
    return response.data;
};