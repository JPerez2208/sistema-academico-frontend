import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';

const GestionEntrevistas = () => {
    const [aspirantesPendientes, setAspirantesPendientes] = useState([]);
    const [entrevistasProgramadas, setEntrevistasProgramadas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');

    // Modal Programar
    const [showModal, setShowModal] = useState(false);
    const [selectedAspirante, setSelectedAspirante] = useState(null);
    const [formData, setFormData] = useState({
        fechaEntrevista: '',
        entrevistador: ''
    });

    // Modal Resultado
    const [showResultadoModal, setShowResultadoModal] = useState(false);
    const [selectedEntrevista, setSelectedEntrevista] = useState(null);
    const [resultadoData, setResultadoData] = useState({
        aprobado: true,
        observaciones: '',
        motivoRechazo: ''
    });

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        try {
            const [aspirantesRes, entrevistasRes] = await Promise.all([
                API.get('/aspirantes'),
                API.get('/entrevistas')
            ]);
            const pendientes = aspirantesRes.data.filter(a => a.estadoSolicitud === 'Pendiente');
            setAspirantesPendientes(pendientes);
            setEntrevistasProgramadas(entrevistasRes.data || []);
        } catch (error) {
            mostrarMensaje('Error al cargar datos', 'error');
        } finally {
            setLoading(false);
        }
    };

    const mostrarMensaje = (texto, tipo) => {
        setMessage(texto);
        setMessageType(tipo);
        setTimeout(() => setMessage(''), 4000);
    };

    const getEspecialidadNombre = (id) => {
        const especialidades = {
            1: 'Administrativo Contable',
            2: 'Desarrollo de Software',
            3: 'Salud y Bienestar',
            4: 'Electronica',
            5: 'Bachillerato General'
        };
        return especialidades[id] || '-';
    };

    const handleProgramar = async (e) => {
        e.preventDefault();
        if (!selectedAspirante) return;
        if (!formData.fechaEntrevista) {
            mostrarMensaje('Seleccione una fecha para la entrevista', 'error');
            return;
        }
        if (!formData.entrevistador.trim()) {
            mostrarMensaje('Ingrese el nombre del entrevistador', 'error');
            return;
        }

        try {
            await API.post('/entrevistas/programar', {
                idAspirante: selectedAspirante.idAspirante,
                fechaEntrevista: formData.fechaEntrevista,
                entrevistador: formData.entrevistador
            });
            mostrarMensaje('Entrevista programada correctamente', 'success');
            setShowModal(false);
            setSelectedAspirante(null);
            setFormData({ fechaEntrevista: '', entrevistador: '' });
            cargarDatos();
        } catch (error) {
            mostrarMensaje('Error al programar entrevista', 'error');
        }
    };

    const handleAceptar = async () => {
        if (!selectedEntrevista) return;
        if (!resultadoData.observaciones.trim()) {
            mostrarMensaje('Ingrese las observaciones de la entrevista', 'error');
            return;
        }

        try {
            await API.post('/entrevistas/registrar-resultado', {
                idAspirante: selectedEntrevista.idAspirante || selectedEntrevista.id,
                aprobado: true,
                observaciones: resultadoData.observaciones,
                motivoRechazo: null
            });

            // También aprobar al aspirante
            await API.put('/aspirantes/registrar-estudiante', {
                idAspirante: selectedEntrevista.idAspirante || selectedEntrevista.id,
                notaExamen: 0,
                idEspecialidad: 5,
                seccion: 'A',
                idClaseAsignada: 1,
                aprobadoPor: 'Direccion'
            });

            mostrarMensaje('Aspirante aprobado exitosamente', 'success');
            setShowResultadoModal(false);
            setSelectedEntrevista(null);
            setResultadoData({ aprobado: true, observaciones: '', motivoRechazo: '' });
            cargarDatos();
        } catch (error) {
            mostrarMensaje('Error al aprobar', 'error');
        }
    };

    const handleRechazar = async () => {
        if (!selectedEntrevista) return;
        if (!resultadoData.motivoRechazo.trim()) {
            mostrarMensaje('Ingrese el motivo del rechazo', 'error');
            return;
        }

        try {
            await API.post('/entrevistas/registrar-resultado', {
                idAspirante: selectedEntrevista.idAspirante || selectedEntrevista.id,
                aprobado: false,
                observaciones: resultadoData.observaciones,
                motivoRechazo: resultadoData.motivoRechazo
            });

            // Rechazar al aspirante
            await API.put(`/aspirantes/rechazar/${selectedEntrevista.idAspirante || selectedEntrevista.id}`, {
                rechazadoPor: 'Direccion',
                motivo: resultadoData.motivoRechazo
            });

            mostrarMensaje('Aspirante rechazado', 'success');
            setShowResultadoModal(false);
            setSelectedEntrevista(null);
            setResultadoData({ aprobado: true, observaciones: '', motivoRechazo: '' });
            cargarDatos();
        } catch (error) {
            mostrarMensaje('Error al rechazar', 'error');
        }
    };

    const abrirResultadoModal = (entrevista) => {
        setSelectedEntrevista(entrevista);
        setResultadoData({
            aprobado: true,
            observaciones: '',
            motivoRechazo: ''
        });
        setShowResultadoModal(true);
    };

    if (loading) {
        return (
            <DashboardLayout title="Gestion de Entrevistas">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Gestion de Entrevistas - Direccion">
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

            {/* Aspirantes Pendientes */}
            <div className="card">
                <h3>Aspirantes Pendientes de Entrevista</h3>
                <div className="table-responsive">
                    <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: '#f1f5f9' }}>
                                <th style={{ padding: '10px', textAlign: 'left' }}>ID</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Nombres</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Apellidos</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Especialidad</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Correo</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Telefono</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {aspirantesPendientes.length === 0 ? (
                                <tr>
                                    <td colSpan="7" style={{ padding: '20px', textAlign: 'center' }}>
                                        No hay aspirantes pendientes
                                    </td>
                                </tr>
                            ) : (
                                aspirantesPendientes.map(a => (
                                    <tr key={a.idAspirante} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                        <td style={{ padding: '8px' }}>{a.idAspirante}</td>
                                        <td style={{ padding: '8px' }}><strong>{a.nombres}</strong></td>
                                        <td style={{ padding: '8px' }}>{a.apellidos}</td>
                                        <td style={{ padding: '8px' }}>{getEspecialidadNombre(a.especialidadAspira)}</td>
                                        <td style={{ padding: '8px' }}>{a.correo || '-'}</td>
                                        <td style={{ padding: '8px' }}>{a.telefono || '-'}</td>
                                        <td style={{ padding: '8px' }}>
                                            <button
                                                className="btn-primary"
                                                onClick={() => {
                                                    setSelectedAspirante(a);
                                                    setShowModal(true);
                                                }}
                                                style={{ padding: '6px 14px', background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                            >
                                                Programar Entrevista
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Entrevistas Programadas */}
            <div className="card">
                <h3>Entrevistas Programadas</h3>
                <div className="table-responsive">
                    <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: '#f1f5f9' }}>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Aspirante</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Fecha</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Entrevistador</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Observaciones</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Estado</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {entrevistasProgramadas.length === 0 ? (
                                <tr>
                                    <td colSpan="6" style={{ padding: '20px', textAlign: 'center' }}>
                                        No hay entrevistas programadas
                                    </td>
                                </tr>
                            ) : (
                                entrevistasProgramadas.map(e => (
                                    <tr key={e.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                        <td style={{ padding: '8px' }}><strong>{e.aspirante}</strong></td>
                                        <td style={{ padding: '8px' }}>{new Date(e.fechaEntrevista).toLocaleString()}</td>
                                        <td style={{ padding: '8px' }}>{e.entrevistador || 'Pendiente'}</td>
                                        <td style={{ padding: '8px' }}>{e.observaciones || '-'}</td>
                                        <td style={{ padding: '8px' }}>
                                            <span style={{
                                                padding: '4px 12px',
                                                borderRadius: '12px',
                                                fontSize: '12px',
                                                fontWeight: 'bold',
                                                backgroundColor: e.estado === 'Programada' ? '#3b82f6' :
                                                    e.estado === 'Aprobado' ? '#16a34a' : '#dc2626',
                                                color: '#fff'
                                            }}>
                                                {e.estado || 'Programada'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '8px' }}>
                                            {e.estado !== 'Aprobado' && e.estado !== 'Rechazado' && (
                                                <button
                                                    className="btn-edit"
                                                    onClick={() => abrirResultadoModal(e)}
                                                    style={{ padding: '6px 14px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                                >
                                                    Registrar Resultado
                                                </button>
                                            )}
                                            {e.estado === 'Aprobado' && (
                                                <span style={{ color: '#16a34a', fontWeight: 'bold' }}>Aprobado</span>
                                            )}
                                            {e.estado === 'Rechazado' && (
                                                <span style={{ color: '#dc2626', fontWeight: 'bold' }}>Rechazado</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Programar Entrevista */}
            {showModal && (
                <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
                    <div className="modal-container" style={{ background: '#fff', borderRadius: '12px', maxWidth: '450px', width: '100%', padding: '24px' }}>
                        <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3>Programar Entrevista</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>X</button>
                        </div>
                        <div className="modal-body">
                            <p><strong>Aspirante:</strong> {selectedAspirante?.nombres} {selectedAspirante?.apellidos}</p>
                            <p><strong>Correo:</strong> {selectedAspirante?.correo || 'No registrado'}</p>
                            <div className="form-group" style={{ marginTop: '12px' }}>
                                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Fecha y Hora *</label>
                                <input
                                    type="datetime-local"
                                    value={formData.fechaEntrevista}
                                    onChange={(e) => setFormData({ ...formData, fechaEntrevista: e.target.value })}
                                    required
                                    className="form-control"
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                />
                            </div>
                            <div className="form-group" style={{ marginTop: '12px' }}>
                                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Entrevistador *</label>
                                <input
                                    type="text"
                                    value={formData.entrevistador}
                                    onChange={(e) => setFormData({ ...formData, entrevistador: e.target.value })}
                                    required
                                    className="form-control"
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    placeholder="Nombre del entrevistador"
                                />
                            </div>
                            <div className="modal-buttons" style={{ display: 'flex', gap: '12px', marginTop: '20px', justifyContent: 'flex-end' }}>
                                <button className="btn-cancel" onClick={() => setShowModal(false)} style={{ padding: '8px 20px', background: '#e5e7eb', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Cancelar</button>
                                <button className="btn-primary" onClick={handleProgramar} style={{ padding: '8px 20px', background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Programar</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Registrar Resultado */}
            {showResultadoModal && (
                <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
                    <div className="modal-container" style={{ background: '#fff', borderRadius: '12px', maxWidth: '450px', width: '100%', padding: '24px' }}>
                        <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3>Registrar Resultado de Entrevista</h3>
                            <button className="modal-close" onClick={() => setShowResultadoModal(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>X</button>
                        </div>
                        <div className="modal-body">
                            <p><strong>Aspirante:</strong> {selectedEntrevista?.aspirante}</p>
                            <p><strong>Fecha Entrevista:</strong> {selectedEntrevista?.fechaEntrevista ? new Date(selectedEntrevista.fechaEntrevista).toLocaleString() : '-'}</p>

                            <div className="form-group" style={{ marginTop: '12px' }}>
                                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Resultado *</label>
                                <select
                                    value={resultadoData.aprobado}
                                    onChange={(e) => setResultadoData({ ...resultadoData, aprobado: e.target.value === 'true' })}
                                    className="form-control"
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                >
                                    <option value="true">Aprobado</option>
                                    <option value="false">Rechazado</option>
                                </select>
                            </div>

                            <div className="form-group" style={{ marginTop: '12px' }}>
                                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Observaciones *</label>
                                <textarea
                                    value={resultadoData.observaciones}
                                    onChange={(e) => setResultadoData({ ...resultadoData, observaciones: e.target.value })}
                                    rows="3"
                                    className="form-control"
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    placeholder="Observaciones de la entrevista..."
                                />
                            </div>

                            {!resultadoData.aprobado && (
                                <div className="form-group" style={{ marginTop: '12px' }}>
                                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Motivo del Rechazo *</label>
                                    <textarea
                                        value={resultadoData.motivoRechazo}
                                        onChange={(e) => setResultadoData({ ...resultadoData, motivoRechazo: e.target.value })}
                                        rows="3"
                                        className="form-control"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                        placeholder="Ingrese el motivo del rechazo..."
                                        required
                                    />
                                </div>
                            )}

                            <div className="modal-buttons" style={{ display: 'flex', gap: '12px', marginTop: '20px', justifyContent: 'flex-end' }}>
                                <button className="btn-cancel" onClick={() => setShowResultadoModal(false)} style={{ padding: '8px 20px', background: '#e5e7eb', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Cancelar</button>
                                {resultadoData.aprobado ? (
                                    <button className="btn-success" onClick={handleAceptar} style={{ padding: '8px 20px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Aceptar</button>
                                ) : (
                                    <button className="btn-danger" onClick={handleRechazar} style={{ padding: '8px 20px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Rechazar</button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default GestionEntrevistas;