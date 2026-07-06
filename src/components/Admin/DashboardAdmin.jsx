import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';

const DashboardAdmin = () => {
    const [stats, setStats] = useState({
        totalUsuarios: 0,
        totalEstudiantes: 0,
        totalDocentes: 0,
        totalAspirantes: 0,
        totalClases: 0,
        backupsRecientes: 0
    });
    const [loading, setLoading] = useState(true);
    const [fechaBackup, setFechaBackup] = useState('');

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        try {
            const [usuarios, estudiantes, docentes, aspirantes, clases] = await Promise.all([
                API.get('/usuarios'),
                API.get('/estudiantes'),
                API.get('/docentes'),
                API.get('/aspirantes'),
                API.get('/clases')
            ]);

            setStats({
                totalUsuarios: usuarios.data?.length || 0,
                totalEstudiantes: estudiantes.data?.length || 0,
                totalDocentes: docentes.data?.length || 0,
                totalAspirantes: aspirantes.data?.length || 0,
                totalClases: clases.data?.length || 0,
                backupsRecientes: 3
            });
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleBackup = async () => {
        try {
            const response = await API.post('/admin/backup');
            alert('Backup realizado correctamente');
            setFechaBackup(new Date().toLocaleString());
        } catch (error) {
            alert('Error al realizar backup');
        }
    };

    if (loading) {
        return (
            <DashboardLayout title="Panel de Administracion">
                <div className="loading">Cargando datos...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Panel de Administracion">
            {/* Tarjetas de estadisticas */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-number">{stats.totalUsuarios}</div>
                    <div className="stat-label">Usuarios</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{stats.totalEstudiantes}</div>
                    <div className="stat-label">Estudiantes</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{stats.totalDocentes}</div>
                    <div className="stat-label">Docentes</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{stats.totalAspirantes}</div>
                    <div className="stat-label">Aspirantes</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{stats.totalClases}</div>
                    <div className="stat-label">Clases</div>
                </div>
            </div>

            {/* Acciones rapidas */}
            <div className="card">
                <h3>Acciones Rapidas</h3>
                <div className="actions-grid">
                    <button className="action-btn" onClick={() => window.location.href = '/admin/usuarios'}>
                        Gestionar Usuarios
                    </button>
                    <button className="action-btn" onClick={() => window.location.href = '/admin/roles'}>
                        Gestionar Roles
                    </button>
                    <button className="action-btn" onClick={() => window.location.href = '/admin/configuracion'}>
                        Configuracion
                    </button>
                    <button className="action-btn" onClick={handleBackup}>
                        Realizar Backup
                    </button>
                </div>
            </div>

            {/* Informacion del sistema */}
            <div className="card">
                <h3>Informacion del Sistema</h3>
                <div className="info-row">
                    <span className="info-label">Version:</span>
                    <span className="info-value">1.0.0</span>
                </div>
                <div className="info-row">
                    <span className="info-label">Ultimo Backup:</span>
                    <span className="info-value">{fechaBackup || 'No realizado'}</span>
                </div>
                <div className="info-row">
                    <span className="info-label">Base de Datos:</span>
                    <span className="info-value">MySQL</span>
                </div>
                <div className="info-row">
                    <span className="info-label">Backend:</span>
                    <span className="info-value">.NET 8.0</span>
                </div>
                <div className="info-row">
                    <span className="info-label">Frontend:</span>
                    <span className="info-value">React 19</span>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default DashboardAdmin;