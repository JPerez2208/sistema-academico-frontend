import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';

const GestionEstudiantesDireccion = () => {
    const [estudiantes, setEstudiantes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [selectedEstudiante, setSelectedEstudiante] = useState(null);
    const [historial, setHistorial] = useState([]);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        setLoading(true);
        try {
            const response = await API.get('/estudiantes');
            setEstudiantes(response.data || []);
        } catch (error) {
            mostrarMensaje('Error al cargar datos', 'error');
        } finally {
            setLoading(false);
        }
    };

    const mostrarMensaje = (texto, tipo) => {
        setMessage(texto);
        setMessageType(tipo);
        setTimeout(() => setMessage(''), 3000);
    };

    const verHistorial = async (estudiante) => {
        setSelectedEstudiante(estudiante);
        setShowModal(true);
        try {
            const response = await API.get(`/inscripciones/estudiante/${estudiante.idEstudiante}`);
            const inscripciones = response.data || [];
            const historialData = await Promise.all(inscripciones.map(async (ins) => {
                const notasRes = await API.get(`/reportes/notas-estudiante/${estudiante.idEstudiante}/${ins.anioLectivo}`);
                const notas = notasRes.data || {};
                return {
                    anio: ins.anioLectivo,
                    clase: ins.clase?.nombreClase || 'Sin clase',
                    promedio: notas.promedioGeneral || 0,
                    aprobadas: notas.materiasAprobadas || 0,
                    reprobadas: notas.materiasReprobadas || 0,
                    estado: notas.promedioGeneral >= 6 ? 'Aprobado' : 'Reprobado'
                };
            }));
            setHistorial(historialData.reverse());
        } catch (error) {
            mostrarMensaje('Error al cargar historial', 'error');
        }
    };

    const estudiantesFiltrados = estudiantes.filter(e => {
        if (!searchTerm) return true;
        const term = searchTerm.toLowerCase();
        return (e.nombres?.toLowerCase().includes(term) ||
            e.apellidos?.toLowerCase().includes(term) ||
            e.codigoEstudiante?.toLowerCase().includes(term) ||
            e.nie?.toLowerCase().includes(term));
    });

    if (loading) {
        return (
            <DashboardLayout title="Gestion de Estudiantes">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Gestion de Estudiantes - Direccion">
            {message && (
                <div style={{
                    padding: '0.75rem',
                    borderRadius: '8px',
                    marginBottom: '1rem',
                    backgroundColor: messageType === 'success' ? '#dcfce7' : '#fee2e2',
                    color: messageType === 'success' ? '#15803d' : '#b91c1c'
                }}>
                    {message}
                </div>
            )}

            <div className="card">
                <div className="filters-row">
                    <input
                        type="text"
                        placeholder="Buscar por nombre, codigo, NIE..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                        style={{ flex: 2 }}
                    />
                </div>

                <div className="table-responsive">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Codigo</th>
                                <th>Nombres</th>
                                <th>Apellidos</th>
                                <th>NIE</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {estudiantesFiltrados.map((e) => (
                                <tr key={e.idEstudiante}>
                                    <td><strong>{e.codigoEstudiante}</strong></td>
                                    <td>{e.nombres}</td>
                                    <td>{e.apellidos}</td>
                                    <td>{e.nie || '-'}</td>
                                    <td>
                                        <span style={{
                                            padding: '4px 12px',
                                            borderRadius: '12px',
                                            fontSize: '12px',
                                            fontWeight: 'bold',
                                            backgroundColor: e.estado ? '#dcfce7' : '#fee2e2',
                                            color: e.estado ? '#15803d' : '#b91c1c'
                                        }}>
                                            {e.estado ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </td>
                                    <td>
                                        <button className="btn-edit" onClick={() => verHistorial(e)}>Historial</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-container" style={{ maxWidth: '600px' }}>
                        <div className="modal-header">
                            <h3>Historial Academico - {selectedEstudiante?.nombres} {selectedEstudiante?.apellidos}</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>X</button>
                        </div>
                        <div className="modal-body">
                            <p><strong>Codigo:</strong> {selectedEstudiante?.codigoEstudiante}</p>
                            <p><strong>NIE:</strong> {selectedEstudiante?.nie || '-'}</p>

                            <h4 style={{ marginTop: '1rem' }}>Historial Academico</h4>
                            {historial.length === 0 ? (
                                <p>No hay historial academico disponible.</p>
                            ) : (
                                <div className="table-responsive">
                                    <table className="data-table">
                                        <thead>
                                            <tr>
                                                <th>Año</th>
                                                <th>Clase</th>
                                                <th>Promedio</th>
                                                <th>Aprobadas</th>
                                                <th>Reprobadas</th>
                                                <th>Estado</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {historial.map((h, index) => (
                                                <tr key={index}>
                                                    <td>{h.anio}</td>
                                                    <td>{h.clase}</td>
                                                    <td>{h.promedio}</td>
                                                    <td style={{ color: '#16a34a' }}>{h.aprobadas}</td>
                                                    <td style={{ color: '#dc2626' }}>{h.reprobadas}</td>
                                                    <td>
                                                        <span style={{
                                                            padding: '4px 12px',
                                                            borderRadius: '12px',
                                                            fontSize: '12px',
                                                            fontWeight: 'bold',
                                                            backgroundColor: h.estado === 'Aprobado' ? '#dcfce7' : '#fee2e2',
                                                            color: h.estado === 'Aprobado' ? '#15803d' : '#b91c1c'
                                                        }}>
                                                            {h.estado}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            <div className="modal-buttons">
                                <button className="btn-cancel" onClick={() => setShowModal(false)}>Cerrar</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default GestionEstudiantesDireccion;