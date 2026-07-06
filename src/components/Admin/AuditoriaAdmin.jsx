import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';

const AuditoriaAdmin = () => {
    const [auditoria, setAuditoria] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        cargarAuditoria();
    }, []);

    const cargarAuditoria = async () => {
        try {
            const response = await API.get('/auditoria');
            setAuditoria(response.data || []);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <DashboardLayout title="Auditoria">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Auditoria del Sistema">
            <div className="card">
                <h3>Registro de Actividades</h3>
                <div className="table-responsive">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Accion</th>
                                <th>Usuario</th>
                                <th>Fecha</th>
                                <th>Detalle</th>
                            </tr>
                        </thead>
                        <tbody>
                            {auditoria.map((item, index) => (
                                <tr key={index}>
                                    <td>{item.accion}</td>
                                    <td>{item.usuario}</td>
                                    <td>{new Date(item.fecha).toLocaleString()}</td>
                                    <td>{item.detalle}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default AuditoriaAdmin;