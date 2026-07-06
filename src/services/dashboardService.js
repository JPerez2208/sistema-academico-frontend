import API from './api';

export const getDashboardResumen = async () => {
    try {
        const response = await API.get('/dashboard/resumen');
        return response.data;
    } catch (error) {
        console.error('Error al cargar dashboard:', error);
        return {
            totalEstudiantes: 0,
            totalDocentes: 0,
            totalClases: 0,
            aspirantesPendientes: 0,
            aspirantesAprobados: 0,
            promedioGeneral: 0,
            aprobados: 0,
            reprobados: 0
        };
    }
};

export const getEstadisticasClase = async (idClase) => {
    try {
        const response = await API.get(`/dashboard/estadisticas-clase/${idClase}`);
        return response.data;
    } catch (error) {
        console.error('Error:', error);
        return null;
    }
};

export const getMejoresEstudiantes = async () => {
    try {
        const response = await API.get('/dashboard/mejores-estudiantes');
        return response.data;
    } catch (error) {
        console.error('Error:', error);
        return [];
    }
};