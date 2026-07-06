import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';

const MisNotas = () => {
    const [notas, setNotas] = useState([]);
    const [periodos, setPeriodos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedPeriodo, setSelectedPeriodo] = useState('');
    const [resumen, setResumen] = useState(null);

    useEffect(() => {
        cargarDatos();
    }, []);

    useEffect(() => {
        if (selectedPeriodo) {
            cargarNotasPorPeriodo();
        }
    }, [selectedPeriodo]);

    const cargarDatos = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const estudiantesRes = await API.get('/estudiantes');
            const estudiante = estudiantesRes.data.find(e => e.codigoEstudiante === user?.codigo);

            if (estudiante) {
                // Cargar periodos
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

    const cargarNotasPorPeriodo = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const estudiantesRes = await API.get('/estudiantes');
            const estudiante = estudiantesRes.data.find(e => e.codigoEstudiante === user?.codigo);

            if (estudiante) {
                const response = await API.get(`/resultados-periodos/estudiante/${estudiante.idEstudiante}/periodo/${selectedPeriodo}`);
                setNotas(response.data || []);

                // Calcular resumen
                const notasData = response.data || [];
                const aprobadas = notasData.filter(n => n.notaAcumulada >= 6).length;
                const reprobadas = notasData.filter(n => n.notaAcumulada < 6 && n.notaAcumulada > 0).length;
                const promedio = notasData.length > 0 ? notasData.reduce((s, n) => s + n.notaAcumulada, 0) / notasData.length : 0;

                setResumen({
                    total: notasData.length,
                    aprobadas,
                    reprobadas,
                    promedio: promedio.toFixed(2)
                });
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    if (loading) {
        return (
            <DashboardLayout title="Mis Notas">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Mis Notas">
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
                    <h3>Resumen del Periodo</h3>
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-number">{resumen.total}</div>
                            <div className="stat-label">Total Materias</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-number" style={{ color: '#16a34a' }}>{resumen.aprobadas}</div>
                            <div className="stat-label">Aprobadas</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-number" style={{ color: '#dc2626' }}>{resumen.reprobadas}</div>
                            <div className="stat-label">Reprobadas</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-number" style={{ color: '#3b82f6' }}>{resumen.promedio}</div>
                            <div className="stat-label">Promedio</div>
                        </div>
                    </div>
                </div>
            )}

            {notas.length > 0 && (
                <div className="card">
                    <h3>Detalle de Notas</h3>
                    <div className="table-responsive">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Materia</th>
                                    <th>Nota</th>
                                    <th>Estado</th>
                                    <th>Recuperacion</th>
                                </tr>
                            </thead>
                            <tbody>
                                {notas.map((n, index) => (
                                    <tr key={index}>
                                        <td>{index + 1}</td>
                                        <td>{n.nombreMateria || 'Sin materia'}</td>
                                        <td><strong>{n.notaAcumulada || 0}</strong></td>
                                        <td>
                                            <span style={{
                                                padding: '4px 12px',
                                                borderRadius: '12px',
                                                fontSize: '12px',
                                                fontWeight: 'bold',
                                                backgroundColor: n.notaAcumulada >= 6 ? '#dcfce7' : '#fee2e2',
                                                color: n.notaAcumulada >= 6 ? '#15803d' : '#b91c1c'
                                            }}>
                                                {n.notaAcumulada >= 6 ? 'Aprobado' : 'Reprobado'}
                                            </span>
                                        </td>
                                        <td>
                                            {n.recuperacion ?
                                                <span style={{ color: '#3b82f6' }}>En proceso</span> :
                                                <span style={{ color: '#9ca3af' }}>-</span>
                                            }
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

export default MisNotas;