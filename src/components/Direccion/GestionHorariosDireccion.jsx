import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';

const GestionHorariosDireccion = () => {
    const [clases, setClases] = useState([]);
    const [materias, setMaterias] = useState([]);
    const [docentes, setDocentes] = useState([]);
    const [horarios, setHorarios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingHorario, setEditingHorario] = useState(null);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [filterClase, setFilterClase] = useState('');
    const [formData, setFormData] = useState({
        idClase: '',
        idMateria: '',
        idDocente: '',
        diaSemana: 'Lunes',
        horaInicio: '07:00',
        horaFin: '08:00',
        aula: '',
        anioLectivo: new Date().getFullYear(),
        jornada: 'Matutina'
    });

    const diasSemana = ['Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes'];

    useEffect(() => {
        cargarDatos();
    }, []);

    useEffect(() => {
        if (filterClase) {
            cargarHorarios();
        }
    }, [filterClase]);

    const cargarDatos = async () => {
        setLoading(true);
        try {
            const [clasesRes, materiasRes, docentesRes] = await Promise.all([
                API.get('/clases'),
                API.get('/materias'),
                API.get('/docentes')
            ]);
            setClases(clasesRes.data || []);
            setMaterias(materiasRes.data || []);
            setDocentes(docentesRes.data || []);
        } catch (error) {
            mostrarMensaje('Error al cargar datos', 'error');
        } finally {
            setLoading(false);
        }
    };

    const cargarHorarios = async () => {
        try {
            const response = await API.get(`/horarios/clase/${filterClase}`);
            setHorarios(response.data || []);
        } catch (error) {
            mostrarMensaje('Error al cargar horarios', 'error');
        }
    };

    const mostrarMensaje = (texto, tipo) => {
        setMessage(texto);
        setMessageType(tipo);
        setTimeout(() => setMessage(''), 4000);
    };

    const handleOpenModal = (horario = null) => {
        if (horario) {
            setEditingHorario(horario);
            setFormData({
                idClase: horario.idClase || filterClase,
                idMateria: horario.idMateria || '',
                idDocente: horario.idDocente || '',
                diaSemana: horario.diaSemana || 'Lunes',
                horaInicio: horario.horaInicio || '07:00',
                horaFin: horario.horaFin || '08:00',
                aula: horario.aula || '',
                anioLectivo: horario.anioLectivo || new Date().getFullYear(),
                jornada: horario.jornada || 'Matutina'
            });
        } else {
            setEditingHorario(null);
            setFormData({
                idClase: filterClase,
                idMateria: '',
                idDocente: '',
                diaSemana: 'Lunes',
                horaInicio: '07:00',
                horaFin: '08:00',
                aula: '',
                anioLectivo: new Date().getFullYear(),
                jornada: 'Matutina'
            });
        }
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Convertir horas a TimeSpan (formato HH:mm)
            const horaInicioParts = formData.horaInicio.split(':');
            const horaFinParts = formData.horaFin.split(':');

            const dataToSend = {
                idClase: parseInt(formData.idClase),
                idMateria: parseInt(formData.idMateria),
                idDocente: parseInt(formData.idDocente),
                diaSemana: formData.diaSemana,
                horaInicio: `${horaInicioParts[0]}:${horaInicioParts[1] || '00'}:00`,
                horaFin: `${horaFinParts[0]}:${horaFinParts[1] || '00'}:00`,
                aula: formData.aula || null,
                anioLectivo: parseInt(formData.anioLectivo),
                jornada: formData.jornada
            };

            console.log('Enviando datos:', dataToSend);

            if (editingHorario) {
                await API.put(`/horarios/${editingHorario.idHorario}`, dataToSend);
                mostrarMensaje('Horario actualizado correctamente', 'success');
            } else {
                await API.post('/horarios', dataToSend);
                mostrarMensaje('Horario creado correctamente', 'success');
            }
            setShowModal(false);
            cargarHorarios();
        } catch (error) {
            console.error('Error:', error);
            mostrarMensaje(error.response?.data?.mensaje || 'Error al guardar', 'error');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Eliminar este horario?')) return;
        try {
            await API.delete(`/horarios/${id}`);
            mostrarMensaje('Horario eliminado correctamente', 'success');
            cargarHorarios();
        } catch (error) {
            mostrarMensaje('Error al eliminar', 'error');
        }
    };

    if (loading) {
        return (
            <DashboardLayout title="Gestion de Horarios">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Gestion de Horarios - Direccion">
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
                <h3>Seleccionar Clase</h3>
                <div className="form-row">
                    <div className="form-group" style={{ flex: 1 }}>
                        <select
                            value={filterClase}
                            onChange={(e) => setFilterClase(e.target.value)}
                            className="form-control"
                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                        >
                            <option value="">Seleccionar Clase</option>
                            {clases.map(c => (
                                <option key={c.idClase} value={c.idClase}>
                                    {c.nombreClase}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group" style={{ flex: 0 }}>
                        <button className="btn-primary" onClick={() => handleOpenModal()} disabled={!filterClase} style={{ padding: '8px 20px' }}>
                            + Agregar Horario
                        </button>
                    </div>
                </div>
            </div>

            {filterClase && horarios.length > 0 && (
                <div className="card">
                    <h3>Lista de Horarios</h3>
                    <div className="table-responsive">
                        <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: '#f1f5f9' }}>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>Dia</th>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>Hora Inicio</th>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>Hora Fin</th>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>Materia</th>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>Docente</th>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>Aula</th>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {horarios.map((h) => {
                                    const docente = docentes.find(d => d.idDocente === h.idDocente);
                                    const materia = materias.find(m => m.idMateria === h.idMateria);
                                    return (
                                        <tr key={h.idHorario} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                            <td style={{ padding: '8px' }}>{h.diaSemana}</td>
                                            <td style={{ padding: '8px' }}>{h.horaInicio}</td>
                                            <td style={{ padding: '8px' }}>{h.horaFin}</td>
                                            <td style={{ padding: '8px' }}>{materia?.nombreMateria || '-'}</td>
                                            <td style={{ padding: '8px' }}>{docente ? `${docente.nombres} ${docente.apellidos}` : '-'}</td>
                                            <td style={{ padding: '8px' }}>{h.aula || '-'}</td>
                                            <td style={{ padding: '8px' }}>
                                                <button
                                                    className="btn-edit"
                                                    onClick={() => handleOpenModal(h)}
                                                    style={{ padding: '4px 12px', marginRight: '4px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                                >
                                                    Editar
                                                </button>
                                                <button
                                                    className="btn-danger"
                                                    onClick={() => handleDelete(h.idHorario)}
                                                    style={{ padding: '4px 12px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                                >
                                                    Eliminar
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {showModal && (
                <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
                    <div className="modal-container" style={{ background: '#fff', borderRadius: '12px', maxWidth: '500px', width: '100%', padding: '24px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3>{editingHorario ? 'Editar Horario' : 'Nuevo Horario'}</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>X</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group" style={{ marginBottom: '12px' }}>
                                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Clase</label>
                                <select
                                    value={formData.idClase}
                                    onChange={(e) => setFormData({ ...formData, idClase: e.target.value })}
                                    className="form-control"
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    required
                                >
                                    <option value="">Seleccionar</option>
                                    {clases.map(c => (
                                        <option key={c.idClase} value={c.idClase}>
                                            {c.nombreClase}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group" style={{ marginBottom: '12px' }}>
                                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Materia</label>
                                <select
                                    value={formData.idMateria}
                                    onChange={(e) => setFormData({ ...formData, idMateria: e.target.value })}
                                    className="form-control"
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    required
                                >
                                    <option value="">Seleccionar</option>
                                    {materias.map(m => (
                                        <option key={m.idMateria} value={m.idMateria}>
                                            {m.nombreMateria}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group" style={{ marginBottom: '12px' }}>
                                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Docente</label>
                                <select
                                    value={formData.idDocente}
                                    onChange={(e) => setFormData({ ...formData, idDocente: e.target.value })}
                                    className="form-control"
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    required
                                >
                                    <option value="">Seleccionar</option>
                                    {docentes.map(d => (
                                        <option key={d.idDocente} value={d.idDocente}>
                                            {d.nombres} {d.apellidos}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div className="form-group">
                                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Dia</label>
                                    <select
                                        value={formData.diaSemana}
                                        onChange={(e) => setFormData({ ...formData, diaSemana: e.target.value })}
                                        className="form-control"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    >
                                        {diasSemana.map(d => (
                                            <option key={d} value={d}>{d}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Hora Inicio</label>
                                    <input
                                        type="time"
                                        value={formData.horaInicio}
                                        onChange={(e) => setFormData({ ...formData, horaInicio: e.target.value })}
                                        className="form-control"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    />
                                </div>
                            </div>
                            <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div className="form-group">
                                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Hora Fin</label>
                                    <input
                                        type="time"
                                        value={formData.horaFin}
                                        onChange={(e) => setFormData({ ...formData, horaFin: e.target.value })}
                                        className="form-control"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    />
                                </div>
                                <div className="form-group">
                                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Aula</label>
                                    <input
                                        type="text"
                                        value={formData.aula}
                                        onChange={(e) => setFormData({ ...formData, aula: e.target.value })}
                                        className="form-control"
                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                    />
                                </div>
                            </div>
                            <div className="form-group" style={{ marginBottom: '12px' }}>
                                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Año Lectivo</label>
                                <input
                                    type="number"
                                    value={formData.anioLectivo}
                                    onChange={(e) => setFormData({ ...formData, anioLectivo: e.target.value })}
                                    className="form-control"
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                />
                            </div>
                            <div className="form-group" style={{ marginBottom: '12px' }}>
                                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Jornada</label>
                                <select
                                    value={formData.jornada}
                                    onChange={(e) => setFormData({ ...formData, jornada: e.target.value })}
                                    className="form-control"
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                                >
                                    <option value="Matutina">Matutina</option>
                                    <option value="Vespertina">Vespertina</option>
                                    <option value="Nocturna">Nocturna</option>
                                </select>
                            </div>
                            <div className="modal-buttons" style={{ display: 'flex', gap: '12px', marginTop: '20px', justifyContent: 'flex-end' }}>
                                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)} style={{ padding: '8px 20px', background: '#e5e7eb', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Cancelar</button>
                                <button type="submit" className="btn-primary" style={{ padding: '8px 20px', background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                                    {editingHorario ? 'Actualizar' : 'Crear'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default GestionHorariosDireccion;