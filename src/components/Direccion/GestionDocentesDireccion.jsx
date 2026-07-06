import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import { getDocentes, createDocente, updateDocente, deleteDocente } from '../../services/docentesService';

const GestionDocentesDireccion = () => {
    const [docentes, setDocentes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [selectedDocente, setSelectedDocente] = useState(null);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        codigoDocente: '',
        nombres: '',
        apellidos: '',
        dui: '',
        correo: '',
        telefono: '',
        especialidadDocente: '',
        tipoDocente: 'Basica',
        fechaIngreso: '',
        estado: true
    });

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        setLoading(true);
        try {
            const data = await getDocentes();
            setDocentes(data || []);
        } catch (error) {
            mostrarMensaje('Error al cargar docentes', 'error');
        } finally {
            setLoading(false);
        }
    };

    const mostrarMensaje = (texto, tipo) => {
        setMessage(texto);
        setMessageType(tipo);
        setTimeout(() => setMessage(''), 4000);
    };

    const handleOpenModal = (docente = null) => {
        if (docente) {
            setSelectedDocente(docente);
            setFormData({
                codigoDocente: docente.codigoDocente || '',
                nombres: docente.nombres || '',
                apellidos: docente.apellidos || '',
                dui: docente.dui || '',
                correo: docente.correo || '',
                telefono: docente.telefono || '',
                especialidadDocente: docente.especialidadDocente || '',
                tipoDocente: docente.tipoDocente || 'Basica',
                fechaIngreso: docente.fechaIngreso ? new Date(docente.fechaIngreso).toISOString().split('T')[0] : '',
                estado: docente.estado !== undefined ? docente.estado : true
            });
        } else {
            setSelectedDocente(null);
            setFormData({
                codigoDocente: '',
                nombres: '',
                apellidos: '',
                dui: '',
                correo: '',
                telefono: '',
                especialidadDocente: '',
                tipoDocente: 'Basica',
                fechaIngreso: '',
                estado: true
            });
        }
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Validar campos requeridos
            if (!formData.codigoDocente.trim()) {
                mostrarMensaje('El código del docente es requerido', 'error');
                setLoading(false);
                return;
            }
            if (!formData.nombres.trim()) {
                mostrarMensaje('Los nombres son requeridos', 'error');
                setLoading(false);
                return;
            }
            if (!formData.apellidos.trim()) {
                mostrarMensaje('Los apellidos son requeridos', 'error');
                setLoading(false);
                return;
            }

            const dataToSend = {
                codigoDocente: formData.codigoDocente.trim(),
                nombres: formData.nombres.trim(),
                apellidos: formData.apellidos.trim(),
                dui: formData.dui || null,
                correo: formData.correo || null,
                telefono: formData.telefono || null,
                especialidadDocente: formData.especialidadDocente || null,
                tipoDocente: formData.tipoDocente || 'Basica',
                fechaIngreso: formData.fechaIngreso || null,
                estado: formData.estado
            };

            console.log('Enviando datos al backend:', JSON.stringify(dataToSend, null, 2));

            if (selectedDocente) {
                await updateDocente(selectedDocente.idDocente, dataToSend);
                mostrarMensaje('Docente actualizado correctamente', 'success');
            } else {
                await createDocente(dataToSend);
                mostrarMensaje('Docente creado correctamente', 'success');
            }
            setShowModal(false);
            cargarDatos();
        } catch (error) {
            console.error('Error completo:', error);
            console.error('Response data:', error.response?.data);
            const mensaje = error.response?.data?.mensaje || error.message || 'Error al guardar';
            mostrarMensaje(mensaje, 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (docente) => {
        if (!window.confirm(`¿Desactivar al docente ${docente.nombres} ${docente.apellidos}?`)) return;

        setLoading(true);
        try {
            await deleteDocente(docente.idDocente);
            mostrarMensaje('Docente desactivado correctamente', 'success');
            cargarDatos();
        } catch (error) {
            const mensaje = error.response?.data?.mensaje || error.message || 'Error al desactivar';
            mostrarMensaje(mensaje, 'error');
        } finally {
            setLoading(false);
        }
    };

    const docentesFiltrados = docentes.filter(d => {
        if (!searchTerm) return true;
        const term = searchTerm.toLowerCase();
        return (d.nombres?.toLowerCase().includes(term) ||
            d.apellidos?.toLowerCase().includes(term) ||
            d.codigoDocente?.toLowerCase().includes(term) ||
            d.correo?.toLowerCase().includes(term));
    });

    if (loading) {
        return (
            <DashboardLayout title="Gestion de Docentes">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Gestion de Docentes - Direccion">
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
                <div className="filters-row" style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                    <input
                        type="text"
                        placeholder="Buscar por nombre, código, correo..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                        style={{ flex: 2, padding: '8px 12px', border: '1px solid #ddd', borderRadius: '6px' }}
                    />
                    <button
                        className="btn-primary"
                        onClick={() => handleOpenModal()}
                        style={{ padding: '8px 20px' }}
                    >
                        + Nuevo Docente
                    </button>
                </div>

                <div className="table-responsive">
                    <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: '#f1f5f9' }}>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Código</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Nombres</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Apellidos</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Correo</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Especialidad</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Estado</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {docentesFiltrados.length === 0 ? (
                                <tr>
                                    <td colSpan="7" style={{ padding: '20px', textAlign: 'center' }}>
                                        No hay docentes registrados
                                    </td>
                                </tr>
                            ) : (
                                docentesFiltrados.map((d) => (
                                    <tr key={d.idDocente} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                        <td style={{ padding: '8px' }}><strong>{d.codigoDocente}</strong></td>
                                        <td style={{ padding: '8px' }}>{d.nombres}</td>
                                        <td style={{ padding: '8px' }}>{d.apellidos}</td>
                                        <td style={{ padding: '8px' }}>{d.correo || '-'}</td>
                                        <td style={{ padding: '8px' }}>{d.especialidadDocente || '-'}</td>
                                        <td style={{ padding: '8px' }}>
                                            <span style={{
                                                padding: '4px 12px',
                                                borderRadius: '12px',
                                                fontSize: '12px',
                                                fontWeight: 'bold',
                                                backgroundColor: d.estado ? '#dcfce7' : '#fee2e2',
                                                color: d.estado ? '#15803d' : '#b91c1c'
                                            }}>
                                                {d.estado ? 'Activo' : 'Inactivo'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '8px' }}>
                                            <button
                                                className="btn-edit"
                                                onClick={() => handleOpenModal(d)}
                                                style={{ padding: '4px 12px', marginRight: '4px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                            >
                                                Editar
                                            </button>
                                            <button
                                                className="btn-danger"
                                                onClick={() => handleDelete(d)}
                                                style={{ padding: '4px 12px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                            >
                                                {d.estado ? 'Desactivar' : 'Activar'}
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
                    <div className="modal-container" style={{ background: '#fff', borderRadius: '12px', maxWidth: '600px', width: '100%', padding: '24px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3>{selectedDocente ? 'Editar Docente' : 'Nuevo Docente'}</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>X</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div className="form-group">
                                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Código *</label>
                                    <input
                                        type="text"
                                        value={formData.codigoDocente}
                                        onChange={(e) => setFormData({ ...formData, codigoDocente: e.target.value })}
                                        required
                                        className="form-control"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    />
                                </div>
                                <div className="form-group">
                                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>DUI</label>
                                    <input
                                        type="text"
                                        value={formData.dui}
                                        onChange={(e) => setFormData({ ...formData, dui: e.target.value })}
                                        className="form-control"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    />
                                </div>
                            </div>
                            <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '12px' }}>
                                <div className="form-group">
                                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Nombres *</label>
                                    <input
                                        type="text"
                                        value={formData.nombres}
                                        onChange={(e) => setFormData({ ...formData, nombres: e.target.value })}
                                        required
                                        className="form-control"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    />
                                </div>
                                <div className="form-group">
                                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Apellidos *</label>
                                    <input
                                        type="text"
                                        value={formData.apellidos}
                                        onChange={(e) => setFormData({ ...formData, apellidos: e.target.value })}
                                        required
                                        className="form-control"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    />
                                </div>
                            </div>
                            <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '12px' }}>
                                <div className="form-group">
                                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Correo</label>
                                    <input
                                        type="email"
                                        value={formData.correo}
                                        onChange={(e) => setFormData({ ...formData, correo: e.target.value })}
                                        className="form-control"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    />
                                </div>
                                <div className="form-group">
                                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Teléfono</label>
                                    <input
                                        type="text"
                                        value={formData.telefono}
                                        onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                                        className="form-control"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    />
                                </div>
                            </div>
                            <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '12px' }}>
                                <div className="form-group">
                                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Especialidad</label>
                                    <input
                                        type="text"
                                        value={formData.especialidadDocente}
                                        onChange={(e) => setFormData({ ...formData, especialidadDocente: e.target.value })}
                                        className="form-control"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    />
                                </div>
                                <div className="form-group">
                                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Tipo</label>
                                    <select
                                        value={formData.tipoDocente}
                                        onChange={(e) => setFormData({ ...formData, tipoDocente: e.target.value })}
                                        className="form-control"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    >
                                        <option value="Basica">Básica</option>
                                        <option value="Tecnica">Técnica</option>
                                        <option value="Ambas">Ambas</option>
                                    </select>
                                </div>
                            </div>
                            <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '12px' }}>
                                <div className="form-group">
                                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Fecha Ingreso</label>
                                    <input
                                        type="date"
                                        value={formData.fechaIngreso}
                                        onChange={(e) => setFormData({ ...formData, fechaIngreso: e.target.value })}
                                        className="form-control"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    />
                                </div>
                                <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '24px' }}>
                                    <label>
                                        <input
                                            type="checkbox"
                                            checked={formData.estado}
                                            onChange={(e) => setFormData({ ...formData, estado: e.target.checked })}
                                        />
                                        {' '}Activo
                                    </label>
                                </div>
                            </div>
                            <div className="modal-buttons" style={{ display: 'flex', gap: '12px', marginTop: '20px', justifyContent: 'flex-end' }}>
                                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)} style={{ padding: '8px 20px', background: '#e5e7eb', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Cancelar</button>
                                <button type="submit" className="btn-primary" style={{ padding: '8px 20px', background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                                    {selectedDocente ? 'Actualizar' : 'Crear'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default GestionDocentesDireccion;