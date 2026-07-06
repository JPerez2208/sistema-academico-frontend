import API from './api';

export const getNiveles = async () => {
    const response = await API.get('/clases/niveles');
    return response.data;
};

export const getNivel = async (id) => {
    const response = await API.get(`/clases/niveles/${id}`);
    return response.data;
};