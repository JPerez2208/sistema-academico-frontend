import API from './api';

export const getPeriodos = async () => {
    const response = await API.get('/periodosacademicos');
    return response.data;
};

export const getPeriodo = async (id) => {
    const response = await API.get(`/periodosacademicos/${id}`);
    return response.data;
};

export const getPeriodoActivo = async () => {
    const response = await API.get('/periodosacademicos/activo');
    return response.data;
};

export const getPeriodosByAnio = async (anio) => {
    const response = await API.get(`/periodosacademicos/anio/${anio}`);
    return response.data;
};

export const createPeriodo = async (data) => {
    const response = await API.post('/periodosacademicos', data);
    return response.data;
};

export const updatePeriodo = async (id, data) => {
    const response = await API.put(`/periodosacademicos/${id}`, data);
    return response.data;
};

export const deletePeriodo = async (id) => {
    const response = await API.delete(`/periodosacademicos/${id}`);
    return response.data;
};