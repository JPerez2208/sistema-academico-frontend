import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';

const COLORS = ['#1e3a5f', '#e67e22', '#16a34a', '#dc2626', '#3b82f6', '#8b5cf6', '#ec489a'];

const DashboardDireccion = () => {
    const [loading, setLoading] = useState(true);
    const [dashboardData, setDashboardData] = useState(null);
    const [aspirantesPorEspecialidad, setAspirantesPorEspecialidad] = useState([]);
    const [aspirantesPorMes, setAspirantesPorMes] = useState([]);
    const [cuposPorEspecialidad, setCuposPorEspecialidad] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [resumen, especialidad, meses, cupos] = await Promise.all([
                    API.get('/dashboard/resumen'),
                    API.get('/dashboard/aspirantes-por-especialidad'),
                    API.get('/dashboard/aspirantes-por-mes'),
                    API.get('/dashboard/cupos-por-especialidad')
                ]);

                setDashboardData(resumen.data);
                setAspirantesPorEspecialidad(especialidad.data || []);
                setAspirantesPorMes(meses.data || []);
                setCuposPorEspecialidad(cupos.data || []);
            } catch (error) {
                console.error('Error:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) {
        return (
            <DashboardLayout title="Dashboard Direccion">
                <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>Cargando datos...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Dashboard Direccion">
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-number">{dashboardData?.totalEstudiantes || 0}</div>
                    <div className="stat-label">Estudiantes Activos</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{dashboardData?.totalDocentes || 0}</div>
                    <div className="stat-label">Docentes</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{dashboardData?.totalClases || 0}</div>
                    <div className="stat-label">Clases</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number" style={{ color: '#3b82f6' }}>{dashboardData?.aspirantesPendientes || 0}</div>
                    <div className="stat-label">Aspirantes Pendientes</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number" style={{ color: '#16a34a' }}>{dashboardData?.aspirantesAprobados || 0}</div>
                    <div className="stat-label">Aspirantes Aprobados</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number" style={{ color: '#1e3a5f' }}>{dashboardData?.promedioGeneral || 0}</div>
                    <div className="stat-label">Promedio General</div>
                </div>
            </div>

            <div className="charts-row">
                <div className="chart-card">
                    <h3>Aspirantes por Especialidad</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie data={aspirantesPorEspecialidad} dataKey="cantidad" nameKey="nombre" cx="50%" cy="50%" outerRadius={100} label>
                                {aspirantesPorEspecialidad.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip /><Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="chart-card">
                    <h3>Aspirantes por Mes</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={aspirantesPorMes}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="nombre" /><YAxis /><Tooltip /><Legend />
                            <Bar dataKey="cantidad" fill="#1e3a5f" name="Cantidad" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="charts-row">
                <div className="chart-card">
                    <h3>Cupos por Especialidad</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={cuposPorEspecialidad}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="nombre" /><YAxis /><Tooltip /><Legend />
                            <Bar dataKey="totales" fill="#1e3a5f" name="Cupos Totales" />
                            <Bar dataKey="ocupados" fill="#e67e22" name="Cupos Ocupados" />
                            <Bar dataKey="disponibles" fill="#16a34a" name="Cupos Disponibles" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                <div className="chart-card">
                    <h3>Rendimiento Academico</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie data={[{ name: 'Aprobados', value: dashboardData?.aprobados || 0 }, { name: 'Reprobados', value: dashboardData?.reprobados || 0 }]} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                                <Cell fill="#16a34a" /><Cell fill="#dc2626" />
                            </Pie>
                            <Tooltip /><Legend />
                        </PieChart>
                    </ResponsiveContainer>
                    <p className="chart-info">Promedio General: {dashboardData?.promedioGeneral || 0}</p>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default DashboardDireccion;