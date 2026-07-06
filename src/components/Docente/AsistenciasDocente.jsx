import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';

const AsistenciasDocente = () => {
    const [clases, setClases] = useState([]);
    const [estudiantes, setEstudiantes] = useState([]);
    const [selectedClase, setSelectedClase] = useState('');
    const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [asistencias, setAsistencias] = useState([]);

    useEffect(() => {
        cargarClases();
    }, []);

    useEffect(() => {
        if (selectedClase && fecha) {
            cargarAsistencias();
        }
    }, [selectedClase, fecha]);

    const cargarClases = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const docentesRes = await API.get('/docentes');
            const docente = docentesRes.data.find(d => d.codigoDocente === user?.codigo);

            if (docente) {
                const response = await API.get(`/docentes/${docente.idDocente}/clases/${new Date().getFullYear()}`);
                setClases(response.data || []);
            }
        } catch (error) {
            mostrarMensaje('Error al cargar clases', 'error');
        } finally {
            setLoading(false);
        }
    };

    const cargarAsistencias = async () => {
        try {
            const response = await API.get(`/asistencias/clase/${selectedClase}/${fecha}`);
            const asistenciasData = response.data || [];

            // Obtener todos los estudiantes de la clase
            const estudiantesRes = await API.get(`/estudiantes/clase/${selectedClase}`);
            const estudiantesData = estudiantesRes.data || [];

            // Combinar estudiantes con asistencias
            const combinado = estudiantesData.map(e => {
                const asistencia = asistenciasData.find(a => a.idEstudiante === e.idEstudiante);
                return {
                    ...e,
                    estado: asistencia?.estado || 'Pendiente',
                    idAsistencia: asistencia?.idAsistencia || null,
                    observaciones: asistencia?.observaciones || ''
                };
            });

            setEstudiantes(combinado);
            setAsistencias(asistenciasData);
        } catch (error) {
            mostrarMensaje('Error al cargar asistencias', 'error');
        }
    };

    const registrarAsistencia = async (idEstudiante, estado) => {
        try {
            const existing = asistencias.find(a => a.idEstudiante === idEstudiante);

            if (existing) {
                await API.put(`/asistencias/${existing.idAsistencia}`, {
                    ...existing,
                    estado,
                    fecha: new Date(fecha)
                });
            } else {
                await API.post('/asistencias', {
                    idEstudiante,
                    idClase: parseInt(selectedClase),
                    idMateria: 1,
                    idDocente: 1,
                    fecha: new Date(fecha),
                    estado,
                    horaRegistro: new Date().toTimeString()
                });
            }
            mostrarMensaje('Asistencia registrada', 'success');
            cargarAsistencias();
        } catch (error) {
            mostrarMensaje('Error al registrar asistencia', 'error');
        }
    };

    const mostrarMensaje = (texto, tipo) => {
        setMessage(texto);
        setMessageType(tipo);
        setTimeout(() => setMessage(''), 3000);
    };

    const getEstadoColor = (estado) => {
        switch (estado) {
            case 'Presente': return '#16a34a';
            case 'Ausente': return '#dc2626';
            case 'Tarde': return '#e67e22';
            case 'Justificado': return '#3b82f6';
            default: return '#6b7280';
        }
    };

    if (loading) {
        return (
            <DashboardLayout title="Asistencias">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Asistencias - Docente">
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
                <h3>Seleccionar Clase y Fecha</h3>
                <div className="form-row">
                    <div className="form-group">
                        <label>Clase</label>
                        <select
                            value={selectedClase}
                            onChange={(e) => setSelectedClase(e.target.value)}
                            className="form-control"
                        >
                            <option value="">Seleccionar</option>
                            {clases.map(c => (
                                <option key={c.idClase} value={c.idClase}>
                                    {c.nombreClase}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Fecha</label>
                        <input
                            type="date"
                            value={fecha}
                            onChange={(e) => setFecha(e.target.value)}
                            className="form-control"
                        />
                    </div>

                    <div className="form-group" style={{ flex: 0 }}>
                        <button className="btn-primary" onClick={cargarAsistencias}>
                            Cargar
                        </button>
                    </div>
                </div>
            </div>

            {estudiantes.length > 0 && (
                <div className="card">
                    <h3>Registro de Asistencias</h3>
                    <div className="table-responsive">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Estudiante</th>
                                    <th>Estado</th>
                                    <th>Observaciones</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {estudiantes.map((e, index) => (
                                    <tr key={index}>
                                        <td>{index + 1}</td>
                                        <td>{e.nombres} {e.apellidos}</td>
                                        <td>
                                            <span style={{
                                                padding: '4px 12px',
                                                borderRadius: '12px',
                                                fontSize: '12px',
                                                fontWeight: 'bold',
                                                backgroundColor: getEstadoColor(e.estado),
                                                color: '#fff'
                                            }}>
                                                {e.estado}
                                            </span>
                                        </td>
                                        <td>
                                            <input
                                                type="text"
                                                value={e.observaciones || ''}
                                                onChange={(ev) => {
                                                    const updated = estudiantes.map(est =>
                                                        est.idEstudiante === e.idEstudiante
                                                            ? { ...est, observaciones: ev.target.value }
                                                            : est
                                                    );
                                                    setEstudiantes(updated);
                                                }}
                                                className="form-control"
                                                style={{ width: '100%' }}
                                            />
                                        </td>
                                        <td>
                                            <button
                                                className="btn-success"
                                                style={{ background: '#16a34a', marginRight: '4px' }}
                                                onClick={() => registrarAsistencia(e.idEstudiante, 'Presente')}
                                            >
                                                P
                                            </button>
                                            <button
                                                className="btn-danger"
                                                style={{ background: '#dc2626', marginRight: '4px' }}
                                                onClick={() => registrarAsistencia(e.idEstudiante, 'Ausente')}
                                            >
                                                A
                                            </button>
                                            <button
                                                className="btn-warning"
                                                style={{ background: '#e67e22', marginRight: '4px' }}
                                                onClick={() => registrarAsistencia(e.idEstudiante, 'Tarde')}
                                            >
                                                T
                                            </button>
                                            <button
                                                className="btn-primary"
                                                style={{ background: '#3b82f6' }}
                                                onClick={() => registrarAsistencia(e.idEstudiante, 'Justificado')}
                                            >
                                                J
                                            </button>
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

export default AsistenciasDocente;