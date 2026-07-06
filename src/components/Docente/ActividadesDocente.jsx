import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';

const ActividadesDocente = () => {
    const [clases, setClases] = useState([]);
    const [materias, setMaterias] = useState([]);
    const [actividades, setActividades] = useState([]);
    const [estudiantes, setEstudiantes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showEstudiantesModal, setShowEstudiantesModal] = useState(false);
    const [editingActividad, setEditingActividad] = useState(null);
    const [selectedActividad, setSelectedActividad] = useState(null);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [formData, setFormData] = useState({
        nombreActividad: '',
        tipoActividad: 'Tarea',
        ponderacion: 10,
        fechaPublicacion: new Date().toISOString().split('T')[0],
        fechaLimite: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
        descripcion: '',
        especificacion: '',
        idClase: '',
        idMateria: ''
    });

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        setLoading(true);
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const docentesRes = await API.get('/docentes');
            const docente = docentesRes.data.find(d => d.codigoDocente === user?.codigo);

            if (docente) {
                const [clasesRes, materiasRes, actividadesRes] = await Promise.all([
                    API.get(`/docentes/${docente.idDocente}/clases/${new Date().getFullYear()}`),
                    API.get(`/docentes/${docente.idDocente}/materias/${new Date().getFullYear()}`),
                    API.get(`/actividades/docente/${docente.idDocente}`)
                ]);
                setClases(clasesRes.data || []);
                setMaterias(materiasRes.data || []);
                setActividades(actividadesRes.data || []);
            }
        } catch (error) {
            mostrarMensaje('Error al cargar datos', 'error');
        } finally {
            setLoading(false);
        }
    };

    const cargarEstudiantes = async (idClase) => {
        try {
            const response = await API.get(`/estudiantes/clase/${idClase}`);
            setEstudiantes(response.data || []);
        } catch (error) {
            mostrarMensaje('Error al cargar estudiantes', 'error');
        }
    };

    const mostrarMensaje = (texto, tipo) => {
        setMessage(texto);
        setMessageType(tipo);
        setTimeout(() => setMessage(''), 4000);
    };

    const handleOpenModal = (actividad = null) => {
        if (actividad) {
            setEditingActividad(actividad);
            setFormData({
                nombreActividad: actividad.nombreActividad || '',
                tipoActividad: actividad.tipoActividad || 'Tarea',
                ponderacion: actividad.ponderacion || 10,
                fechaPublicacion: actividad.fechaPublicacion ? new Date(actividad.fechaPublicacion).toISOString().split('T')[0] : '',
                fechaLimite: actividad.fechaLimite ? new Date(actividad.fechaLimite).toISOString().split('T')[0] : '',
                descripcion: actividad.descripcion || '',
                especificacion: actividad.especificacion || '',
                idClase: actividad.idClase || '',
                idMateria: actividad.idMateria || ''
            });
        } else {
            setEditingActividad(null);
            setFormData({
                nombreActividad: '',
                tipoActividad: 'Tarea',
                ponderacion: 10,
                fechaPublicacion: new Date().toISOString().split('T')[0],
                fechaLimite: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
                descripcion: '',
                especificacion: '',
                idClase: '',
                idMateria: ''
            });
        }
        setShowModal(true);
    };

    const handleVerEstudiantes = async (actividad) => {
        setSelectedActividad(actividad);
        await cargarEstudiantes(actividad.idClase);
        setShowEstudiantesModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.nombreActividad.trim()) {
            mostrarMensaje('El nombre de la actividad es requerido', 'error');
            return;
        }
        if (!formData.idClase) {
            mostrarMensaje('Seleccione una clase', 'error');
            return;
        }
        if (!formData.idMateria) {
            mostrarMensaje('Seleccione una materia', 'error');
            return;
        }

        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const docentesRes = await API.get('/docentes');
            const docente = docentesRes.data.find(d => d.codigoDocente === user?.codigo);

            const dataToSend = {
                ...formData,
                idDocente: docente?.idDocente,
                idClase: parseInt(formData.idClase),
                idMateria: parseInt(formData.idMateria),
                ponderacion: parseFloat(formData.ponderacion)
            };

            if (editingActividad) {
                await API.put(`/actividades/${editingActividad.idActividad}`, dataToSend);
                mostrarMensaje('Actividad actualizada correctamente', 'success');
            } else {
                await API.post('/actividades', dataToSend);
                mostrarMensaje('Actividad creada correctamente', 'success');
            }
            setShowModal(false);
            cargarDatos();
        } catch (error) {
            mostrarMensaje(error.response?.data?.mensaje || 'Error al guardar', 'error');
        }
    };

    const handleDelete = async (id, nombre) => {
        if (!window.confirm(`Eliminar la actividad "${nombre}"?`)) return;
        try {
            await API.delete(`/actividades/${id}`);
            mostrarMensaje('Actividad eliminada correctamente', 'success');
            cargarDatos();
        } catch (error) {
            mostrarMensaje('Error al eliminar', 'error');
        }
    };

    const getTipoColor = (tipo) => {
        const colores = {
            'Tarea': '#3b82f6',
            'Examen': '#dc2626',
            'Proyecto': '#16a34a',
            'Participacion': '#e67e22',
            'Laboratorio': '#8b5cf6'
        };
        return colores[tipo] || '#6b7280';
    };

    const getClaseNombre = (idClase) => {
        const clase = clases.find(c => c.idClase === idClase);
        return clase ? clase.nombreClase : '-';
    };

    if (loading) {
        return (
            <DashboardLayout title="Actividades">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Actividades - Docente">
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3>Mis Actividades</h3>
                    <button className="btn-primary" onClick={() => handleOpenModal()} style={{ padding: '8px 20px', background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                        + Nueva Actividad
                    </button>
                </div>

                <div className="table-responsive">
                    <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: '#f1f5f9' }}>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Nombre</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Tipo</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Ponderacion</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Clase</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Fecha Limite</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Estado</th>
                                <th style={{ padding: '10px', textAlign: 'left' }}>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {actividades.length === 0 ? (
                                <tr>
                                    <td colSpan="7" style={{ padding: '20px', textAlign: 'center' }}>
                                        No hay actividades creadas
                                    </td>
                                </tr>
                            ) : (
                                actividades.map((a) => (
                                    <tr key={a.idActividad} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                        <td style={{ padding: '8px' }}><strong>{a.nombreActividad}</strong></td>
                                        <td style={{ padding: '8px' }}>
                                            <span style={{
                                                padding: '4px 12px',
                                                borderRadius: '12px',
                                                fontSize: '12px',
                                                fontWeight: 'bold',
                                                backgroundColor: getTipoColor(a.tipoActividad),
                                                color: '#fff'
                                            }}>
                                                {a.tipoActividad}
                                            </span>
                                        </td>
                                        <td style={{ padding: '8px' }}>{a.ponderacion}%</td>
                                        <td style={{ padding: '8px' }}>{getClaseNombre(a.idClase)}</td>
                                        <td style={{ padding: '8px' }}>{new Date(a.fechaLimite).toLocaleDateString()}</td>
                                        <td style={{ padding: '8px' }}>
                                            <span style={{
                                                padding: '4px 12px',
                                                borderRadius: '12px',
                                                fontSize: '12px',
                                                fontWeight: 'bold',
                                                backgroundColor: a.estado === 'Activo' ? '#dcfce7' : '#fee2e2',
                                                color: a.estado === 'Activo' ? '#15803d' : '#b91c1c'
                                            }}>
                                                {a.estado}
                                            </span>
                                        </td>
                                        <td style={{ padding: '8px' }}>
                                            <button className="btn-edit" onClick={() => handleOpenModal(a)} style={{ padding: '4px 12px', marginRight: '4px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Editar</button>
                                            <button className="btn-primary" onClick={() => handleVerEstudiantes(a)} style={{ padding: '4px 12px', marginRight: '4px', background: '#8b5cf6', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Estudiantes</button>
                                            <button className="btn-danger" onClick={() => handleDelete(a.idActividad, a.nombreActividad)} style={{ padding: '4px 12px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Eliminar</button>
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
                            <h3>{editingActividad ? 'Editar Actividad' : 'Nueva Actividad'}</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>X</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group" style={{ marginBottom: '12px' }}>
                                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Nombre de la Actividad *</label>
                                <input
                                    type="text"
                                    value={formData.nombreActividad}
                                    onChange={(e) => setFormData({ ...formData, nombreActividad: e.target.value })}
                                    required
                                    className="form-control"
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                />
                            </div>

                            <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div className="form-group">
                                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Tipo de Actividad</label>
                                    <select
                                        value={formData.tipoActividad}
                                        onChange={(e) => setFormData({ ...formData, tipoActividad: e.target.value })}
                                        className="form-control"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    >
                                        <option value="Tarea">Tarea</option>
                                        <option value="Examen">Examen</option>
                                        <option value="Proyecto">Proyecto</option>
                                        <option value="Participacion">Participacion</option>
                                        <option value="Laboratorio">Laboratorio</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Ponderacion (%)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={formData.ponderacion}
                                        onChange={(e) => setFormData({ ...formData, ponderacion: e.target.value })}
                                        className="form-control"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    />
                                </div>
                            </div>

                            <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '12px' }}>
                                <div className="form-group">
                                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Clase</label>
                                    <select
                                        value={formData.idClase}
                                        onChange={(e) => setFormData({ ...formData, idClase: e.target.value })}
                                        className="form-control"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                        required
                                    >
                                        <option value="">Seleccionar Clase</option>
                                        {clases.map(c => (
                                            <option key={c.idClase} value={c.idClase}>
                                                {c.nombreClase}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Materia</label>
                                    <select
                                        value={formData.idMateria}
                                        onChange={(e) => setFormData({ ...formData, idMateria: e.target.value })}
                                        className="form-control"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                        required
                                    >
                                        <option value="">Seleccionar Materia</option>
                                        {materias.map(m => (
                                            <option key={m.idMateria} value={m.idMateria}>
                                                {m.nombreMateria}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '12px' }}>
                                <div className="form-group">
                                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Fecha Publicacion</label>
                                    <input
                                        type="date"
                                        value={formData.fechaPublicacion}
                                        onChange={(e) => setFormData({ ...formData, fechaPublicacion: e.target.value })}
                                        className="form-control"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    />
                                </div>
                                <div className="form-group">
                                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Fecha Limite</label>
                                    <input
                                        type="date"
                                        value={formData.fechaLimite}
                                        onChange={(e) => setFormData({ ...formData, fechaLimite: e.target.value })}
                                        className="form-control"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    />
                                </div>
                            </div>

                            <div className="form-group" style={{ marginTop: '12px' }}>
                                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Descripcion</label>
                                <textarea
                                    value={formData.descripcion}
                                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                                    rows="2"
                                    className="form-control"
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    placeholder="Descripcion de la actividad..."
                                />
                            </div>

                            <div className="form-group" style={{ marginTop: '12px' }}>
                                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Especificacion</label>
                                <textarea
                                    value={formData.especificacion}
                                    onChange={(e) => setFormData({ ...formData, especificacion: e.target.value })}
                                    rows="4"
                                    className="form-control"
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    placeholder="Detalles especificos de la actividad, requisitos, criterios de evaluacion..."
                                />
                            </div>

                            <div className="modal-buttons" style={{ display: 'flex', gap: '12px', marginTop: '20px', justifyContent: 'flex-end' }}>
                                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)} style={{ padding: '8px 20px', background: '#e5e7eb', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Cancelar</button>
                                <button type="submit" className="btn-primary" style={{ padding: '8px 20px', background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                                    {editingActividad ? 'Actualizar' : 'Crear'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showEstudiantesModal && (
                <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
                    <div className="modal-container" style={{ background: '#fff', borderRadius: '12px', maxWidth: '600px', width: '100%', padding: '24px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3>Estudiantes - {selectedActividad?.nombreActividad}</h3>
                            <button className="modal-close" onClick={() => setShowEstudiantesModal(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>X</button>
                        </div>
                        <div className="modal-body">
                            <p><strong>Clase:</strong> {getClaseNombre(selectedActividad?.idClase)}</p>
                            <p><strong>Materia:</strong> {materias.find(m => m.idMateria === selectedActividad?.idMateria)?.nombreMateria || '-'}</p>
                            <p><strong>Total Estudiantes:</strong> {estudiantes.length}</p>

                            <hr style={{ margin: '16px 0' }} />

                            <div className="table-responsive">
                                <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ background: '#f1f5f9' }}>
                                            <th style={{ padding: '10px', textAlign: 'left' }}>#</th>
                                            <th style={{ padding: '10px', textAlign: 'left' }}>Codigo</th>
                                            <th style={{ padding: '10px', textAlign: 'left' }}>Estudiante</th>
                                            <th style={{ padding: '10px', textAlign: 'left' }}>Estado</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {estudiantes.length === 0 ? (
                                            <tr>
                                                <td colSpan="4" style={{ padding: '20px', textAlign: 'center' }}>
                                                    No hay estudiantes inscritos en esta clase
                                                </td>
                                            </tr>
                                        ) : (
                                            estudiantes.map((e, index) => (
                                                <tr key={e.idEstudiante} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                                    <td style={{ padding: '8px' }}>{index + 1}</td>
                                                    <td style={{ padding: '8px' }}>{e.codigoEstudiante}</td>
                                                    <td style={{ padding: '8px' }}><strong>{e.nombres} {e.apellidos}</strong></td>
                                                    <td style={{ padding: '8px' }}>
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
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        <div className="modal-buttons" style={{ marginTop: '20px' }}>
                            <button className="btn-cancel" onClick={() => setShowEstudiantesModal(false)} style={{ padding: '8px 20px', background: '#e5e7eb', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Cerrar</button>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default ActividadesDocente;