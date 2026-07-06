import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';

const MiConducta = () => {
    const [conducta, setConducta] = useState([]);
    const [resumen, setResumen] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedPeriodo, setSelectedPeriodo] = useState('');
    const [periodos, setPeriodos] = useState([]);

    useEffect(() => {
        cargarDatos();
    }, []);

    useEffect(() => {
        if (selectedPeriodo) {
            cargarConductaPorPeriodo();
        }
    }, [selectedPeriodo]);

    const cargarDatos = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const estudiantesRes = await API.get('/estudiantes');
            const estudiante = estudiantesRes.data.find(e => e.codigoEstudiante === user?.codigo);

            if (estudiante) {
                const periodosRes = await API.get('/periodosacademicos');
                setPeriodos(periodosRes.data || []);

                if (periodosRes.data.length > 0) {
                    setSelectedPeriodo(periodosRes.data[0].idPeriodo);
                }
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const cargarConductaPorPeriodo = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const estudiantesRes = await API.get('/estudiantes');
            const estudiante = estudiantesRes.data.find(e => e.codigoEstudiante === user?.codigo);

            if (estudiante) {
                const response = await API.get(`/conducta/estudiante/${estudiante.idEstudiante}/periodo/${selectedPeriodo}`);
                const data = response.data || {};
                setConducta(data.conducta || []);
                setResumen({
                    totalPuntos: data.totalPuntos || 0,
                    calificacion: data.calificacion || 'Sin calificar'
                });
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const getGravedadColor = (gravedad) => {
        switch (gravedad) {
            case 'Leve': return '#16a34a';
            case 'Moderada': return '#e67e22';
            case 'Grave': return '#dc2626';
            case 'Muy Grave': return '#7f1d1d';
            default: return '#6b7280';
        }
    };

    if (loading) {
        return (
            <DashboardLayout title="Mi Conducta">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Mi Conducta">
            <div className="card">
                <h3>Seleccionar Periodo</h3>
                <div className="form-group">
                    <select
                        value={selectedPeriodo}
                        onChange={(e) => setSelectedPeriodo(e.target.value)}
                        className="form-control"
                        style={{ maxWidth: '300px' }}
                    >
                        {periodos.map((p) => (
                            <option key={p.idPeriodo} value={p.idPeriodo}>
                                {p.nombre} - {p.anioLectivo}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {resumen && (
                <div className="card">
                    <h3>Resumen de Conducta</h3>
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-number">{resumen.totalPuntos}</div>
                            <div className="stat-label">Puntos de Demerito</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-number" style={{
                                color: resumen.totalPuntos <= 5 ? '#16a34a' : resumen.totalPuntos <= 10 ? '#e67e22' : '#dc2626'
                            }}>
                                {resumen.calificacion}
                            </div>
                            <div className="stat-label">Calificacion</div>
                        </div>
                    </div>
                </div>
            )}

            {conducta.length > 0 && (
                <div className="card">
                    <h3>Historial de Faltas</h3>
                    <div className="table-responsive">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Fecha</th>
                                    <th>Tipo</th>
                                    <th>Gravedad</th>
                                    <th>Descripcion</th>
                                    <th>Puntos</th>
                                    <th>Estado</th>
                                </tr>
                            </thead>
                            <tbody>
                                {conducta.map((c) => (
                                    <tr key={c.idFaltas}>
                                        <td>{new Date(c.fecha).toLocaleDateString()}</td>
                                        <td>{c.tipo}</td>
                                        <td>
                                            <span style={{
                                                padding: '4px 12px',
                                                borderRadius: '12px',
                                                fontSize: '12px',
                                                fontWeight: 'bold',
                                                backgroundColor: getGravedadColor(c.gravedad),
                                                color: '#fff'
                                            }}>
                                                {c.gravedad}
                                            </span>
                                        </td>
                                        <td>{c.descripcion || '-'}</td>
                                        <td>{c.puntosDemerito}</td>
                                        <td>
                                            <span style={{
                                                padding: '4px 12px',
                                                borderRadius: '12px',
                                                fontSize: '12px',
                                                fontWeight: 'bold',
                                                backgroundColor: c.estado === 'Activa' ? '#dcfce7' : '#fee2e2',
                                                color: c.estado === 'Activa' ? '#15803d' : '#b91c1c'
                                            }}>
                                                {c.estado}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default MiConducta;