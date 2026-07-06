import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';

const DocumentosEstudiantes = () => {
    const [estudiantes, setEstudiantes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedEstudiante, setSelectedEstudiante] = useState(null);
    const [documentos, setDocumentos] = useState([]);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        tipo: '',
        nombre: '',
        archivo: null,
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

    const mostrarMensaje = (texto, tipo) => {
        setMessage(texto);
        setMessageType(tipo);
        setTimeout(() => setMessage(''), 4000);
    };

    const handleSelectEstudiante = (e) => {
        const id = e.target.value;
        setSelectedEstudiante(id);
        if (id) {
            cargarDocumentos(id);
        } else {
            setDocumentos([]);
        }
    };

    const cargarDocumentos = async (idEstudiante) => {
        try {
            // Simular carga de documentos
            const documentosSimulados = [
                { id: 1, tipo: 'Certificado de Notas', nombre: 'certificado_notas.pdf', fecha: '2026-06-20' },
                { id: 2, tipo: 'Constancia de Estudio', nombre: 'constancia_estudio.pdf', fecha: '2026-06-15' },
                { id: 3, tipo: 'Partida de Nacimiento', nombre: 'partida_nacimiento.pdf', fecha: '2026-06-10' }
            ];
            setDocumentos(documentosSimulados);
        } catch (error) {
            mostrarMensaje('Error al cargar documentos', 'error');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = new FormData();
            data.append('idEstudiante', selectedEstudiante);
            data.append('tipo', formData.tipo);
            data.append('nombre', formData.nombre);
            data.append('fecha', formData.fecha);
            if (formData.archivo) {
                data.append('archivo', formData.archivo);
            }

            // Simular guardado
            mostrarMensaje('Documento agregado correctamente', 'success');
            setShowModal(false);
            setFormData({ tipo: '', nombre: '', archivo: null, fecha: new Date().toISOString().split('T')[0] });
            if (selectedEstudiante) {
                cargarDocumentos(selectedEstudiante);
            }
        } catch (error) {
            mostrarMensaje('Error al agregar documento', 'error');
        }
    };

    if (loading) {
        return (
            <DashboardLayout title="Documentos">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Documentos de Estudiantes - Registro Academico">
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
                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                        >
                            <option value="">Seleccionar Estudiante</option>
                            {estudiantes.map(e => (
                                <option key={e.idEstudiante} value={e.idEstudiante}>
                                    {e.nombres} {e.apellidos} - {e.codigoEstudiante}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group" style={{ flex: 0 }}>
                        <button className="btn-primary" onClick={() => setShowModal(true)} disabled={!selectedEstudiante} style={{ padding: '8px 16px', background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                            + Agregar Documento
                        </button>
                    </div>
                </div>
            </div>

            {documentos.length > 0 && (
                <div className="card">
                    <h3>Documentos del Estudiante</h3>
                    <div className="table-responsive">
                        <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: '#f1f5f9' }}>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>#</th>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>Tipo</th>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>Nombre</th>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>Fecha</th>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {documentos.map((doc, index) => (
                                    <tr key={doc.id || index} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                        <td style={{ padding: '8px' }}>{index + 1}</td>
                                        <td style={{ padding: '8px' }}>{doc.tipo}</td>
                                        <td style={{ padding: '8px' }}>{doc.nombre}</td>
                                        <td style={{ padding: '8px' }}>{new Date(doc.fecha).toLocaleDateString()}</td>
                                        <td style={{ padding: '8px' }}>
                                            <button className="btn-edit" style={{ padding: '4px 12px', marginRight: '4px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Ver</button>
                                            <button className="btn-danger" style={{ padding: '4px 12px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Eliminar</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {showModal && (
                <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
                    <div className="modal-container" style={{ background: '#fff', borderRadius: '12px', maxWidth: '500px', width: '100%', padding: '24px' }}>
                        <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3>Agregar Documento</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>X</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group" style={{ marginBottom: '12px' }}>
                                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Tipo de Documento</label>
                                <select
                                    value={formData.tipo}
                                    onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                                    className="form-control"
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    required
                                >
                                    <option value="">Seleccionar</option>
                                    <option value="Certificado de Notas">Certificado de Notas</option>
                                    <option value="Constancia de Estudio">Constancia de Estudio</option>
                                    <option value="Partida de Nacimiento">Partida de Nacimiento</option>
                                    <option value="Certificado de Conducta">Certificado de Conducta</option>
                                    <option value="Otro">Otro</option>
                                </select>
                            </div>
                            <div className="form-group" style={{ marginBottom: '12px' }}>
                                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Nombre del Documento</label>
                                <input
                                    type="text"
                                    value={formData.nombre}
                                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                                    className="form-control"
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    required
                                    placeholder="Ej: Certificado de Notas 2026"
                                />
                            </div>
                            <div className="form-group" style={{ marginBottom: '12px' }}>
                                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Archivo</label>
                                <input
                                    type="file"
                                    onChange={(e) => setFormData({ ...formData, archivo: e.target.files[0] })}
                                    className="form-control"
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                />
                            </div>
                            <div className="form-group" style={{ marginBottom: '12px' }}>
                                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Fecha</label>
                                <input
                                    type="date"
                                    value={formData.fecha}
                                    onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                                    className="form-control"
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                />
                            </div>
                            <div className="modal-buttons" style={{ display: 'flex', gap: '12px', marginTop: '20px', justifyContent: 'flex-end' }}>
                                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)} style={{ padding: '8px 20px', background: '#e5e7eb', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Cancelar</button>
                                <button type="submit" className="btn-primary" style={{ padding: '8px 20px', background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Guardar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default DocumentosEstudiantes;