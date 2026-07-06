import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';

const ReportesSistemaAdmin = () => {
    const [reportes, setReportes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        cargarReportes();
    }, []);

    const cargarReportes = async () => {
        try {
            const response = await API.get('/reportessistema');
            setReportes(response.data || []);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const generarReporte = async (id) => {
        try {
            const response = await API.get(`/reportessistema/${id}`);
            alert(`Reporte generado: ${response.data.nombre}`);
        } catch (error) {
            alert('Error al generar reporte');
        }
    };

    if (loading) {
        return (
            <DashboardLayout title="Reportes del Sistema">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Reportes del Sistema">
            <div className="card">
                <h3>Reportes Disponibles</h3>
                <div className="table-responsive">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nombre</th>
                                <th>Descripcion</th>
                                <th>Ultima Generacion</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reportes.map(r => (
                                <tr key={r.id}>
                                    <td>{r.id}</td>
                                    <td>{r.nombre}</td>
                                    <td>{r.descripcion}</td>
                                    <td>{new Date(r.fecha).toLocaleDateString()}</td>
                                    <td>
                                        <button className="btn-primary" onClick={() => generarReporte(r.id)}>Generar</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default ReportesSistemaAdmin;