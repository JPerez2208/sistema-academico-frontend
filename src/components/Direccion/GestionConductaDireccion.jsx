import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';

const GestionConductaDireccion = () => {
    const [estudiantes, setEstudiantes] = useState([]);
    const [conducta, setConducta] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedEstudiante, setSelectedEstudiante] = useState(null);
    const [resumen, setResumen] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [formData, setFormData] = useState({
        idEstudiante: '',
        tipo: '',
        gravedad: 'Leve',
        descripcion: '',
        fecha: new Date().toISOString().split('T')[0]
    });

    useEffect(() => {
        cargarEstudiantes();
    }, []);

    const cargarEstudiantes = async () => {
        try {
            const response = await API.get('/estudiantes');
            setEstudiantes(response.data || []);
        } catch (error) {
            mostrarMensaje('Error al cargar estudiantes', 'error');
        } finally {
            setLoading(false);
        }
    };

    const cargarConducta = async (idEstudiante) => {
        try {
            const response = await API.get(`/conducta/estudiante/${idEstudiante}`);
            setConducta(response.data?.conducta || []);
            setResumen({
                totalPuntos: response.data?.totalPuntos || 0,
                calificacion: response.data?.calificacion || 'Sin calificar'
            });
        } catch (error) {
            mostrarMensaje('Error al cargar conducta', 'error');
        }
    };

    const handleSelectEstudiante = (e) => {
        const id = e.target.value;
        setSelectedEstudiante(id);
        if (id) {
            cargarConducta(id);
        } else {
            setConducta([]);
            setResumen(null);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await API.post('/conducta', {
                ...formData,
                idEstudiante: parseInt(formData.idEstudiante)
            });
            mostrarMensaje('Falta registrada correctamente', 'success');
            setShowModal(false);
            if (selectedEstudiante) {
                cargarConducta(selectedEstudiante);
            }
        } catch (error) {
            mostrarMensaje('Error al registrar falta', 'error');
        }
    };

    const handleAnular = async (id) => {
        if (!window.confirm('Anular esta falta?')) return;
        try {
            await API.put(`/conducta/${id}/anular`);
            mostrarMensaje('Falta anulada correctamente', 'success');
            if (selectedEstudiante) {
                cargarConducta(selectedEstudiante);
            }
        } catch (error) {
            mostrarMensaje('Error al anular', 'error');
        }
    };

    const mostrarMensaje = (texto, tipo) => {
        setMessage(texto);
        setMessageType(tipo);
        setTimeout(() => setMessage(''), 3000);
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
            <DashboardLayout title="Gestion de Conducta">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Gestion de Conducta - Direccion">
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
                <h3>Seleccionar Estudiante</h3>
                <div className="form-row">
                    <div className="form-group" style={{ flex: 1 }}>
                        <select
                            value={selectedEstudiante || ''}
                            onChange={handleSelectEstudiante}
                            className="form-control"
                        >
                            <option value="">Seleccionar Estudiante</option>
                            {estudiantes.map(e => (
                                <option key={e.idEstudiante} value={e.idEstudiante}>
                                    {e.nombres} {e.apellidos}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group" style={{ flex: 0 }}>
                        <button className="btn-primary" onClick={() => {
                            if (selectedEstudiante) {
                                setFormData({ ...formData, idEstudiante: selectedEstudiante });
                                setShowModal(true);
                            } else {
                                mostrarMensaje('Seleccione un estudiante primero', 'error');
                            }
                        }}>
                            + Registrar Falta
                        </button>
                    </div>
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
                                    <th>Acciones</th>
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
                                        <td>
                                            {c.estado === 'Activa' && (
                                                <button className="btn-danger" onClick={() => handleAnular(c.idFaltas)}>
                                                    Anular
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-container" style={{ maxWidth: '500px' }}>
                        <div className="modal-header">
                            <h3>Registrar Falta</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>X</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Tipo de Falta *</label>
                                <input
                                    type="text"
                                    value={formData.tipo}
                                    onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                                    required
                                    className="form-control"
                                    placeholder="Ej: Falta de respeto"
                                />
                            </div>
                            <div className="form-group">
                                <label>Gravedad *</label>
                                <select
                                    value={formData.gravedad}
                                    onChange={(e) => setFormData({ ...formData, gravedad: e.target.value })}
                                    required
                                    className="form-control"
                                >
                                    <option value="Leve">Leve</option>
                                    <option value="Moderada">Moderada</option>
                                    <option value="Grave">Grave</option>
                                    <option value="Muy Grave">Muy Grave</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Descripcion *</label>
                                <textarea
                                    value={formData.descripcion}
                                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                                    required
                                    rows="3"
                                    className="form-control"
                                />
                            </div>
                            <div className="form-group">
                                <label>Fecha</label>
                                <input
                                    type="date"
                                    value={formData.fecha}
                                    onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                                    className="form-control"
                                />
                            </div>
                            <div className="modal-buttons">
                                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>Cancelar</button>
                                <button type="submit" className="btn-primary">Registrar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default GestionConductaDireccion;