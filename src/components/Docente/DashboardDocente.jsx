import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';

const DashboardDocente = () => {
    const [user, setUser] = useState(null);
    const [clases, setClases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalClases: 0,
        totalEstudiantes: 0,
        totalMaterias: 0
    });

    useEffect(() => {
        const userData = JSON.parse(localStorage.getItem('user'));
        setUser(userData);
        cargarDatos(userData);
    }, []);

    const cargarDatos = async (userData) => {
        try {
            // Obtener el docente por código
            const docentesRes = await API.get('/docentes');
            const docente = docentesRes.data.find(d => d.codigoDocente === userData?.codigo);

            if (docente) {
                const clasesRes = await API.get(`/docentes/${docente.idDocente}/clases/${new Date().getFullYear()}`);
                setClases(clasesRes.data || []);

                setStats({
                    totalClases: clasesRes.data?.length || 0,
                    totalEstudiantes: clasesRes.data?.reduce((sum, c) => sum + (c.estudiantes || 0), 0) || 0,
                    totalMaterias: clasesRes.data?.length || 0
                });
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <DashboardLayout title="Dashboard Docente">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Dashboard Docente">
            <div className="welcome-card">
                <h2>Bienvenido, {user?.nombres || 'Docente'}</h2>
                <p>Resumen de tus clases y estudiantes</p>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-number" style={{ color: '#3b82f6' }}>{stats.totalClases}</div>
                    <div className="stat-label">Clases Asignadas</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number" style={{ color: '#16a34a' }}>{stats.totalEstudiantes}</div>
                    <div className="stat-label">Total Estudiantes</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number" style={{ color: '#e67e22' }}>{stats.totalMaterias}</div>
                    <div className="stat-label">Materias</div>
                </div>
            </div>

            <div className="card">
                <h3>Mis Clases</h3>
                <div className="table-responsive">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Clase</th>
                                <th>Seccion</th>
                                <th>Estudiantes</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {clases.map((c) => (
                                <tr key={c.idClase}>
                                    <td><strong>{c.nombreClase}</strong></td>
                                    <td>{c.seccion}</td>
                                    <td>{c.estudiantes || 0}</td>
                                    <td>
                                        <button className="btn-edit" onClick={() => window.location.href = '/docente/mis-clases'}>
                                            Ver Detalle
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="card">
                <h3>Acciones Rapidas</h3>
                <div className="actions-grid">
                    <button className="action-btn" onClick={() => window.location.href = '/docente/mis-clases'}>
                        Mis Clases
                    </button>
                    <button className="action-btn" onClick={() => window.location.href = '/docente/asistencias'}>
                        Registrar Asistencias
                    </button>
                    <button className="action-btn" onClick={() => window.location.href = '/docente/calificaciones'}>
                        Calificaciones
                    </button>
                    <button className="action-btn" onClick={() => window.location.href = '/docente/horario'}>
                        Mi Horario
                    </button>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default DashboardDocente;