import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';

const ConstanciasEstudiante = () => {
    const [estudiante, setEstudiante] = useState(null);
    const [loading, setLoading] = useState(true);
    const [tipoConstancia, setTipoConstancia] = useState('estudio');

    useEffect(() => {
        cargarEstudiante();
    }, []);

    const cargarEstudiante = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const estudiantesRes = await API.get('/estudiantes');
            const estudianteData = estudiantesRes.data.find(e => e.codigoEstudiante === user?.codigo);
            setEstudiante(estudianteData);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const generarConstancia = async () => {
        if (!estudiante) return;

        try {
            let endpoint = '';
            if (tipoConstancia === 'estudio') {
                endpoint = `/constancias/estudio/${estudiante.idEstudiante}`;
            } else if (tipoConstancia === 'conducta') {
                endpoint = `/constancias/conducta/${estudiante.idEstudiante}`;
            }

            const response = await API.get(endpoint);
            const data = response.data;

            // Simular descarga de PDF
            alert(`Constancia de ${tipoConstancia} generada para ${data.nombreCompleto}`);
            console.log('Datos de constancia:', data);
        } catch (error) {
            alert('Error al generar la constancia');
            console.error('Error:', error);
        }
    };

    if (loading) {
        return (
            <DashboardLayout title="Constancias">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Constancias">
            <div className="card">
                <h3>Generar Constancias</h3>

                <div className="form-group">
                    <label>Tipo de Constancia</label>
                    <select
                        value={tipoConstancia}
                        onChange={(e) => setTipoConstancia(e.target.value)}
                        className="form-control"
                    >
                        <option value="estudio">Constancia de Estudio</option>
                        <option value="conducta">Constancia de Conducta</option>
                    </select>
                </div>

                <div style={{
                    padding: '1rem',
                    background: '#f8fafc',
                    borderRadius: '8px',
                    marginBottom: '1rem'
                }}>
                    <p><strong>Estudiante:</strong> {estudiante?.nombres} {estudiante?.apellidos}</p>
                    <p><strong>Codigo:</strong> {estudiante?.codigoEstudiante}</p>
                    <p><strong>NIE:</strong> {estudiante?.nie || '-'}</p>
                </div>

                <button className="btn-primary" onClick={generarConstancia}>
                    Generar Constancia
                </button>
            </div>
        </DashboardLayout>
    );
};

export default ConstanciasEstudiante;