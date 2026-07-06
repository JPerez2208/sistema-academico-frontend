import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';

const GestionAspirantesDireccion = () => {
    const [aspirantes, setAspirantes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [showModalNota, setShowModalNota] = useState(false);
    const [showModalAprobar, setShowModalAprobar] = useState(false);
    const [showModalRechazo, setShowModalRechazo] = useState(false);
    const [showModalEspera, setShowModalEspera] = useState(false);
    const [showModalDocumentos, setShowModalDocumentos] = useState(false);
    const [selectedAspirante, setSelectedAspirante] = useState(null);
    const [documentosData, setDocumentosData] = useState(null);
    const [filterEstado, setFilterEstado] = useState('todos');
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        notaExamen: '',
        especialidadId: '',
        seccion: 'A',
        motivo: '',
        observacion: ''
    });

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        setLoading(true);
        try {
            const response = await API.get('/aspirantes');
            setAspirantes(response.data || []);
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
        return especialidades[id] || 'Bachillerato General';
    };

    const getEstadoColor = (estado) => {
        switch (estado) {
            case 'Aprobado': return '#16a34a';
            case 'Rechazado': return '#dc2626';
            case 'En Espera': return '#e67e22';
            default: return '#3b82f6';
        }
    };

    const verDocumentos = async (aspirante) => {
        try {
            const response = await API.get(`/aspirantes/${aspirante.idAspirante}/documentos`);
            setDocumentosData(response.data);
            setSelectedAspirante(aspirante);
            setShowModalDocumentos(true);
        } catch (error) {
            mostrarMensaje('Error al cargar documentos', 'error');
        }
    };

    const handleRegistrarNota = async () => {
        if (!selectedAspirante) return;
        if (!formData.notaExamen || parseFloat(formData.notaExamen) < 0 || parseFloat(formData.notaExamen) > 10) {
            mostrarMensaje('Ingrese una nota valida entre 0 y 10', 'error');
            return;
        }
        try {
            await API.post('/aspirantes/sp_registrar_nota_examen', {
                p_id_aspirante: selectedAspirante.idAspirante,
                p_nota_examen: parseFloat(formData.notaExamen)
            });
            mostrarMensaje('Nota registrada correctamente', 'success');
            setShowModalNota(false);
            setSelectedAspirante(null);
            setFormData({ ...formData, notaExamen: '' });
            cargarDatos();
        } catch (error) {
            mostrarMensaje(error.response?.data?.mensaje || 'Error al registrar nota', 'error');
        }
    };

    const handleAprobar = async () => {
        if (!selectedAspirante) return;
        if (!formData.especialidadId) {
            mostrarMensaje('Seleccione una especialidad', 'error');
            return;
        }

        const nota = parseFloat(selectedAspirante.notaExamen || 0);
        if (nota < 6) {
            mostrarMensaje('La nota minima para aprobar es 6', 'error');
            return;
        }

        try {
            await API.put('/aspirantes/registrar-estudiante', {
                idAspirante: selectedAspirante.idAspirante,
                notaExamen: nota,
                idEspecialidad: parseInt(formData.especialidadId),
                seccion: formData.seccion,
                idClaseAsignada: 1,
                aprobadoPor: 'Direccion'
            });
            mostrarMensaje('Aspirante aprobado y registrado como estudiante', 'success');
            setShowModalAprobar(false);
            setSelectedAspirante(null);
            setFormData({ ...formData, especialidadId: '', seccion: 'A' });
            cargarDatos();
        } catch (error) {
            mostrarMensaje(error.response?.data?.mensaje || 'Error al aprobar', 'error');
        }
    };

    const handleRechazar = async () => {
        if (!selectedAspirante) return;
        if (!formData.motivo.trim()) {
            mostrarMensaje('Ingrese un motivo de rechazo', 'error');
            return;
        }
        try {
            await API.put(`/aspirantes/rechazar/${selectedAspirante.idAspirante}`, {
                rechazadoPor: 'Direccion',
                motivo: formData.motivo
            });
            mostrarMensaje('Aspirante rechazado correctamente', 'success');
            setShowModalRechazo(false);
            setSelectedAspirante(null);
            setFormData({ ...formData, motivo: '' });
            cargarDatos();
        } catch (error) {
            mostrarMensaje(error.response?.data?.mensaje || 'Error al rechazar', 'error');
        }
    };

    const handleEspera = async () => {
        if (!selectedAspirante) return;
        if (!formData.observacion.trim()) {
            mostrarMensaje('Ingrese una observacion', 'error');
            return;
        }
        try {
            await API.put(`/aspirantes/espera/${selectedAspirante.idAspirante}`, {
                entrevistadoPor: 'Direccion',
                observacion: formData.observacion
            });
            mostrarMensaje('Aspirante en lista de espera', 'success');
            setShowModalEspera(false);
            setSelectedAspirante(null);
            setFormData({ ...formData, observacion: '' });
            cargarDatos();
        } catch (error) {
            mostrarMensaje(error.response?.data?.mensaje || 'Error al poner en espera', 'error');
        }
    };

    const aspirantesFiltrados = aspirantes.filter(a => {
        if (filterEstado !== 'todos' && a.estadoSolicitud !== filterEstado) return false;
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            return (a.nombres?.toLowerCase().includes(term) ||
                a.apellidos?.toLowerCase().includes(term) ||
                a.nie?.toLowerCase().includes(term) ||
                a.correo?.toLowerCase().includes(term));
        }
        return true;
    });

    if (loading) {
        return (
            <DashboardLayout title="Gestion de Aspirantes">
                <div className="loading">Cargando datos...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Gestion de Aspirantes - Direccion">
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

            <div className="card" style={{ marginBottom: '1rem' }}>
                <div className="filters-row" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <input
                        type="text"
                        placeholder="Buscar por nombre, NIE, correo..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                        style={{ flex: 2, padding: '8px 12px', border: '1px solid #ddd', borderRadius: '6px', minWidth: '200px' }}
                    />
                    <select
                        value={filterEstado}
                        onChange={(e) => setFilterEstado(e.target.value)}
                        className="filter-select"
                        style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: '6px' }}
                    >
                        <option value="todos">Todos los estados</option>
                        <option value="Pendiente">Pendientes</option>
                        <option value="Aprobado">Aprobados</option>
                        <option value="Rechazado">Rechazados</option>
                        <option value="En Espera">En Espera</option>
                    </select>
                </div>
            </div>

            <div className="card">
                <h3>Lista de Aspirantes</h3>
                <div className="table-responsive">
                    <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: '#f1f5f9' }}>
                                <th style={{ padding: '10px', textAlign: 'left' }}>ID</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Nombres</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Apellidos</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>NIE</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Nota</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Especialidad</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Estado</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Documentos</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {aspirantesFiltrados.length === 0 ? (
                                <tr>
                                    <td colSpan="9" style={{ padding: '20px', textAlign: 'center' }}>
                                        No hay aspirantes registrados
                                    </td>
                                </tr>
                            ) : (
                                aspirantesFiltrados.map((a) => (
                                    <tr key={a.idAspirante} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                        <td style={{ padding: '8px' }}>{a.idAspirante}</td>
                                        <td style={{ padding: '8px' }}><strong>{a.nombres}</strong></td>
                                        <td style={{ padding: '8px' }}>{a.apellidos}</td>
                                        <td style={{ padding: '8px' }}>{a.nie || '-'}</td>
                                        <td style={{ padding: '8px' }}>
                                            <span style={{
                                                padding: '4px 10px',
                                                borderRadius: '10px',
                                                fontSize: '12px',
                                                fontWeight: 'bold',
                                                backgroundColor: a.notaExamen ? '#dcfce7' : '#fee2e2',
                                                color: a.notaExamen ? '#15803d' : '#b91c1c'
                                            }}>
                                                {a.notaExamen || 'Pendiente'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '8px' }}>
                                            {getEspecialidadNombre(a.especialidadAspira)}
                                        </td>
                                        <td style={{ padding: '8px' }}>
                                            <span style={{
                                                padding: '4px 12px',
                                                borderRadius: '12px',
                                                fontSize: '12px',
                                                fontWeight: 'bold',
                                                backgroundColor: getEstadoColor(a.estadoSolicitud),
                                                color: '#fff'
                                            }}>
                                                {a.estadoSolicitud || 'Pendiente'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '8px' }}>
                                            <button
                                                onClick={() => verDocumentos(a)}
                                                style={{
                                                    padding: '4px 10px',
                                                    background: '#8b5cf6',
                                                    color: '#fff',
                                                    border: 'none',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    fontSize: '12px'
                                                }}
                                            >
                                                Ver Archivos
                                            </button>
                                        </td>
                                        <td style={{ padding: '8px' }}>
                                            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                                                {a.estadoSolicitud === 'Pendiente' && !a.notaExamen && (
                                                    <button
                                                        onClick={() => {
                                                            setSelectedAspirante(a);
                                                            setShowModalNota(true);
                                                        }}
                                                        style={{
                                                            padding: '6px 14px',
                                                            background: '#3b82f6',
                                                            color: '#fff',
                                                            border: 'none',
                                                            borderRadius: '4px',
                                                            cursor: 'pointer',
                                                            fontSize: '13px'
                                                        }}
                                                    >
                                                        Nota
                                                    </button>
                                                )}

                                                {a.estadoSolicitud === 'Pendiente' && a.notaExamen && (
                                                    <button
                                                        onClick={() => {
                                                            setSelectedAspirante(a);
                                                            setFormData({ ...formData, especialidadId: '', seccion: 'A' });
                                                            setShowModalAprobar(true);
                                                        }}
                                                        style={{
                                                            padding: '6px 14px',
                                                            background: '#16a34a',
                                                            color: '#fff',
                                                            border: 'none',
                                                            borderRadius: '4px',
                                                            cursor: 'pointer',
                                                            fontSize: '13px'
                                                        }}
                                                    >
                                                        Aceptar
                                                    </button>
                                                )}

                                                {a.estadoSolicitud === 'Pendiente' && (
                                                    <button
                                                        onClick={() => {
                                                            setSelectedAspirante(a);
                                                            setShowModalRechazo(true);
                                                        }}
                                                        style={{
                                                            padding: '6px 14px',
                                                            background: '#dc2626',
                                                            color: '#fff',
                                                            border: 'none',
                                                            borderRadius: '4px',
                                                            cursor: 'pointer',
                                                            fontSize: '13px'
                                                        }}
                                                    >
                                                        Rechazar
                                                    </button>
                                                )}

                                                {a.estadoSolicitud === 'Pendiente' && (
                                                    <button
                                                        onClick={() => {
                                                            setSelectedAspirante(a);
                                                            setShowModalEspera(true);
                                                        }}
                                                        style={{
                                                            padding: '6px 14px',
                                                            background: '#e67e22',
                                                            color: '#fff',
                                                            border: 'none',
                                                            borderRadius: '4px',
                                                            cursor: 'pointer',
                                                            fontSize: '13px'
                                                        }}
                                                    >
                                                        Espera
                                                    </button>
                                                )}

                                                {a.estadoSolicitud === 'Aprobado' && (
                                                    <span style={{ padding: '6px 14px', background: '#dcfce7', color: '#15803d', borderRadius: '4px', fontSize: '13px', fontWeight: 'bold' }}>
                                                        Aprobado
                                                    </span>
                                                )}
                                                {a.estadoSolicitud === 'Rechazado' && (
                                                    <span style={{ padding: '6px 14px', background: '#fee2e2', color: '#b91c1c', borderRadius: '4px', fontSize: '13px', fontWeight: 'bold' }}>
                                                        Rechazado
                                                    </span>
                                                )}
                                                {a.estadoSolicitud === 'En Espera' && (
                                                    <span style={{ padding: '6px 14px', background: '#fef3c7', color: '#b45309', borderRadius: '4px', fontSize: '13px', fontWeight: 'bold' }}>
                                                        En Espera
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModalDocumentos && documentosData && (
                <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
                    <div className="modal-container" style={{ background: '#fff', borderRadius: '12px', maxWidth: '550px', width: '100%', padding: '24px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3>Documentos del Aspirante</h3>
                            <button className="modal-close" onClick={() => setShowModalDocumentos(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>X</button>
                        </div>
                        <div className="modal-body">
                            <p><strong>Nombre:</strong> {documentosData.nombres} {documentosData.apellidos}</p>
                            <p><strong>Correo:</strong> {documentosData.correo || 'No registrado'}</p>
                            <p><strong>Telefono:</strong> {documentosData.telefono || 'No registrado'}</p>
                            <p><strong>Promedio Anterior:</strong> {documentosData.promedioAnterior || 'No registrado'}</p>

                            <hr style={{ margin: '16px 0' }} />

                            <div className="form-group">
                                <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px' }}>Fotografia:</label>
                                {documentosData.fotoUrl ? (
                                    <div>
                                        <img
                                            src={documentosData.fotoUrl}
                                            alt="Foto del aspirante"
                                            style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px' }}
                                            onError={(e) => {
                                                e.target.style.display = 'none';
                                                e.target.parentElement.innerHTML = '<p style={{ color: "#dc2626" }}>No se pudo cargar la imagen</p>';
                                            }}
                                        />
                                    </div>
                                ) : (
                                    <p style={{ color: '#999' }}>No hay foto disponible</p>
                                )}
                            </div>

                            <div className="form-group" style={{ marginTop: '16px' }}>
                                <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px' }}>Documento PDF:</label>
                                {documentosData.pdfUrl ? (
                                    <div>
                                        <a
                                            href={documentosData.pdfUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{
                                                display: 'inline-block',
                                                padding: '8px 16px',
                                                background: '#dc2626',
                                                color: '#fff',
                                                textDecoration: 'none',
                                                borderRadius: '4px'
                                            }}
                                        >
                                            Ver PDF
                                        </a>
                                    </div>
                                ) : (
                                    <p style={{ color: '#999' }}>No hay documento PDF disponible</p>
                                )}
                            </div>
                        </div>
                        <div className="modal-buttons" style={{ display: 'flex', gap: '12px', marginTop: '20px', justifyContent: 'flex-end' }}>
                            <button className="btn-cancel" onClick={() => setShowModalDocumentos(false)} style={{ padding: '8px 20px', background: '#e5e7eb', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Cerrar</button>
                        </div>
                    </div>
                </div>
            )}

            {showModalNota && (
                <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
                    <div className="modal-container" style={{ background: '#fff', borderRadius: '12px', maxWidth: '450px', width: '100%', padding: '24px' }}>
                        <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3>Registrar Nota de Examen</h3>
                            <button className="modal-close" onClick={() => setShowModalNota(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>X</button>
                        </div>
                        <div className="modal-body">
                            <p><strong>Aspirante:</strong> {selectedAspirante?.nombres} {selectedAspirante?.apellidos}</p>
                            <div className="form-group" style={{ marginTop: '12px' }}>
                                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Nota (0-10) *</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    max="10"
                                    value={formData.notaExamen}
                                    onChange={(e) => setFormData({ ...formData, notaExamen: e.target.value })}
                                    className="form-control"
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    required
                                    autoFocus
                                />
                            </div>
                            <div className="modal-buttons" style={{ display: 'flex', gap: '12px', marginTop: '20px', justifyContent: 'flex-end' }}>
                                <button className="btn-cancel" onClick={() => setShowModalNota(false)} style={{ padding: '8px 20px', background: '#e5e7eb', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Cancelar</button>
                                <button className="btn-primary" onClick={handleRegistrarNota} style={{ padding: '8px 20px', background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Guardar Nota</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showModalAprobar && (
                <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
                    <div className="modal-container" style={{ background: '#fff', borderRadius: '12px', maxWidth: '450px', width: '100%', padding: '24px' }}>
                        <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3>Aprobar Aspirante</h3>
                            <button className="modal-close" onClick={() => setShowModalAprobar(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>X</button>
                        </div>
                        <div className="modal-body">
                            <p><strong>Aspirante:</strong> {selectedAspirante?.nombres} {selectedAspirante?.apellidos}</p>
                            <p><strong>Nota Examen:</strong> {selectedAspirante?.notaExamen}</p>
                            <p style={{ color: '#e67e22', fontSize: '14px' }}>Nota minima para aprobar: 6</p>
                            <div className="form-group" style={{ marginTop: '12px' }}>
                                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Especialidad *</label>
                                <select
                                    value={formData.especialidadId}
                                    onChange={(e) => setFormData({ ...formData, especialidadId: e.target.value })}
                                    className="form-control"
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    required
                                >
                                    <option value="">Seleccionar Especialidad</option>
                                    <option value="1">Administrativo Contable</option>
                                    <option value="2">Desarrollo de Software</option>
                                    <option value="3">Salud y Bienestar</option>
                                    <option value="4">Electronica</option>
                                    <option value="5">Bachillerato General</option>
                                </select>
                            </div>
                            <div className="form-group" style={{ marginTop: '12px' }}>
                                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Seccion</label>
                                <select
                                    value={formData.seccion}
                                    onChange={(e) => setFormData({ ...formData, seccion: e.target.value })}
                                    className="form-control"
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                >
                                    <option value="A">A</option>
                                    <option value="B">B</option>
                                    <option value="C">C</option>
                                </select>
                            </div>
                            <div className="modal-buttons" style={{ display: 'flex', gap: '12px', marginTop: '20px', justifyContent: 'flex-end' }}>
                                <button className="btn-cancel" onClick={() => setShowModalAprobar(false)} style={{ padding: '8px 20px', background: '#e5e7eb', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Cancelar</button>
                                <button className="btn-success" onClick={handleAprobar} style={{ padding: '8px 20px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Aprobar</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showModalRechazo && (
                <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
                    <div className="modal-container" style={{ background: '#fff', borderRadius: '12px', maxWidth: '450px', width: '100%', padding: '24px' }}>
                        <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3>Rechazar Aspirante</h3>
                            <button className="modal-close" onClick={() => setShowModalRechazo(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>X</button>
                        </div>
                        <div className="modal-body">
                            <p><strong>Aspirante:</strong> {selectedAspirante?.nombres} {selectedAspirante?.apellidos}</p>
                            <div className="form-group" style={{ marginTop: '12px' }}>
                                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Motivo del Rechazo *</label>
                                <textarea
                                    value={formData.motivo}
                                    onChange={(e) => setFormData({ ...formData, motivo: e.target.value })}
                                    className="form-control"
                                    rows="3"
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    required
                                />
                            </div>
                            <div className="modal-buttons" style={{ display: 'flex', gap: '12px', marginTop: '20px', justifyContent: 'flex-end' }}>
                                <button className="btn-cancel" onClick={() => setShowModalRechazo(false)} style={{ padding: '8px 20px', background: '#e5e7eb', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Cancelar</button>
                                <button className="btn-danger" onClick={handleRechazar} style={{ padding: '8px 20px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Rechazar</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showModalEspera && (
                <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
                    <div className="modal-container" style={{ background: '#fff', borderRadius: '12px', maxWidth: '450px', width: '100%', padding: '24px' }}>
                        <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3>Lista de Espera</h3>
                            <button className="modal-close" onClick={() => setShowModalEspera(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>X</button>
                        </div>
                        <div className="modal-body">
                            <p><strong>Aspirante:</strong> {selectedAspirante?.nombres} {selectedAspirante?.apellidos}</p>
                            <div className="form-group" style={{ marginTop: '12px' }}>
                                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Observacion *</label>
                                <textarea
                                    value={formData.observacion}
                                    onChange={(e) => setFormData({ ...formData, observacion: e.target.value })}
                                    className="form-control"
                                    rows="3"
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    required
                                />
                            </div>
                            <div className="modal-buttons" style={{ display: 'flex', gap: '12px', marginTop: '20px', justifyContent: 'flex-end' }}>
                                <button className="btn-cancel" onClick={() => setShowModalEspera(false)} style={{ padding: '8px 20px', background: '#e5e7eb', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Cancelar</button>
                                <button className="btn-warning" onClick={handleEspera} style={{ padding: '8px 20px', background: '#e67e22', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Poner en Espera</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default GestionAspirantesDireccion;