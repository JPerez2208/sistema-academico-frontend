import API from './api';

export const getDocenteMaterias = async () => {
    const response = await API.get('/docentematerias');
    return response.data;
};

export const getDocenteMateria = async (id) => {
    const response = await API.get(`/docentematerias/${id}`);
    return response.data;
};

export const getDocenteMateriasByDocente = async (idDocente, anio) => {
    const response = await API.get(`/docentematerias/docente/${idDocente}/anio/${anio}`);
    return response.data;
};

export const getDocenteMateriasByClase = async (idClase, anio) => {
    const response = await API.get(`/docentematerias/clase/${idClase}/anio/${anio}`);
    return response.data;
};

export const createDocenteMateria = async (data) => {
    const response = await API.post('/docentematerias', data);
    return response.data;
};

export const updateDocenteMateria = async (id, data) => {
    const response = await API.put(`/docentematerias/${id}`, data);
    return response.data;
};

export const deleteDocenteMateria = async (id) => {
    const response = await API.delete(`/docentematerias/${id}`);
    return response.data;
};