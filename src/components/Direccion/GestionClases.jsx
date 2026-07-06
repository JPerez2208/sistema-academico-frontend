import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';

const GestionClases = () => {
    const [clases, setClases] = useState([]);
    const [niveles, setNiveles] = useState([
        { id: 1, nombre: 'Primer Año' },
        { id: 2, nombre: 'Segundo Año' },
        { id: 3, nombre: 'Tercer Año' }
    ]);
    const [especialidades, setEspecialidades] = useState([]);
    const [secciones, setSecciones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingClase, setEditingClase] = useState(null);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [formData, setFormData] = useState({
        idNivel: '',
        idEspecialidad: '',
        idSeccion: '',
        cupoMaximo: 30,
        anioLectivo: new Date().getFullYear()
    });

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        setLoading(true);
        try {
            const [clasesRes, especialidadesRes, seccionesRes] = await Promise.all([
                API.get('/clases'),
                API.get('/clases/especialidades'),
                API.get('/clases/secciones')
            ]);
            setClases(clasesRes.data || []);
            setEspecialidades(especialidadesRes.data || []);
            setSecciones(seccionesRes.data || []);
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

    const handleOpenModal = (clase = null) => {
        if (clase) {
            setEditingClase(clase);
            setFormData({
                idNivel: clase.idNivel || '',
                idEspecialidad: clase.idEspecialidad || '',
                idSeccion: clase.idSeccion || '',
                cupoMaximo: clase.cupoMaximo || 30,
                anioLectivo: clase.anioLectivo || new Date().getFullYear()
            });
        } else {
            setEditingClase(null);
            setFormData({
                idNivel: '',
                idEspecialidad: '',
                idSeccion: '',
                cupoMaximo: 30,
                anioLectivo: new Date().getFullYear()
            });
        }
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const idNivelNum = Number(formData.idNivel);
        const idSeccionNum = Number(formData.idSeccion);
        const cupoMaximoNum = Number(formData.cupoMaximo);
        const anioLectivoNum = Number(formData.anioLectivo);

        if (isNaN(idNivelNum) || idNivelNum === 0) {
            mostrarMensaje('Seleccione un Año / Nivel valido', 'error');
            return;
        }
        if (isNaN(idSeccionNum) || idSeccionNum === 0) {
            mostrarMensaje('Seleccione una Seccion valida', 'error');
            return;
        }

        try {
            const dataToSend = {
                idNivel: idNivelNum,
                idGrado: idNivelNum,
                idSeccion: idSeccionNum,
                cupoMaximo: cupoMaximoNum,
                anioLectivo: anioLectivoNum
            };

            if (formData.idEspecialidad && formData.idEspecialidad !== '') {
                const idEspecialidadNum = Number(formData.idEspecialidad);
                if (!isNaN(idEspecialidadNum) && idEspecialidadNum > 0) {
                    dataToSend.idEspecialidad = idEspecialidadNum;
                }
            }

            if (editingClase) {
                await API.put(`/clases/${editingClase.idClase}`, dataToSend);
                mostrarMensaje('Clase actualizada correctamente', 'success');
            } else {
                await API.post('/clases', dataToSend);
                mostrarMensaje('Clase creada correctamente', 'success');
            }
            setShowModal(false);
            cargarDatos();
        } catch (error) {
            mostrarMensaje(error.response?.data?.mensaje || 'Error al guardar', 'error');
        }
    };

    const handleDelete = async (clase) => {
        if (clase.cupoActual > 0) {
            mostrarMensaje(`No se puede eliminar porque tiene ${clase.cupoActual} estudiantes`, 'error');
            return;
        }
        if (window.confirm(`Eliminar la clase "${clase.nombreClase}"?`)) {
            try {
                await API.delete(`/clases/${clase.idClase}`);
                mostrarMensaje('Clase eliminada correctamente', 'success');
                cargarDatos();
            } catch (error) {
                mostrarMensaje('Error al eliminar', 'error');
            }
        }
    };

    const getNivelNombre = (id) => {
        const nivel = niveles.find(n => n.id === id);
        return nivel ? nivel.nombre : '-';
    };

    const getEspecialidadNombre = (id) => {
        if (!id) return 'Bachillerato General';
        const especialidad = especialidades.find(e => e.idEspecialidad === id);
        return especialidad ? especialidad.nombreEspecialidad : 'Bachillerato General';
    };

    const getSeccionNombre = (id) => {
        const seccion = secciones.find(s => s.idSeccion === id);
        return seccion ? `Seccion ${seccion.nombreSeccion}` : '-';
    };

    if (loading) {
        return (
            <DashboardLayout title="Gestion de Clases">
                <div className="loading">Cargando datos...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Gestion de Clases - Direccion">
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
                    <h3>Lista de Clases</h3>
                    <button className="btn-primary" onClick={() => handleOpenModal()}>
                        + Nueva Clase
                    </button>
                </div>

                <div className="table-responsive">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Año</th>
                                <th>Especialidad</th>
                                <th>Seccion</th>
                                <th>Nombre Clase</th>
                                <th>Cupo Max</th>
                                <th>Cupo Actual</th>
                                <th>Disponible</th>
                                <th>Año Lectivo</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {clases.map((c) => (
                                <tr key={c.idClase}>
                                    <td>{c.idClase}</td>
                                    <td>{getNivelNombre(c.idNivel)}</td>
                                    <td>{getEspecialidadNombre(c.idEspecialidad)}</td>
                                    <td>{getSeccionNombre(c.idSeccion)}</td>
                                    <td><strong>{c.nombreClase}</strong></td>
                                    <td>{c.cupoMaximo}</td>
                                    <td>{c.cupoActual}</td>
                                    <td style={{ color: c.cupoMaximo - c.cupoActual > 0 ? '#16a34a' : '#dc2626' }}>
                                        {c.cupoMaximo - c.cupoActual}
                                    </td>
                                    <td>{c.anioLectivo}</td>
                                    <td>
                                        <button className="btn-edit" onClick={() => handleOpenModal(c)}>Editar</button>
                                        <button className="btn-danger" onClick={() => handleDelete(c)}>Eliminar</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-container" style={{ maxWidth: '500px' }}>
                        <div className="modal-header">
                            <h3>{editingClase ? 'Editar Clase' : 'Nueva Clase'}</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>X</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Año / Nivel *</label>
                                <select
                                    value={formData.idNivel}
                                    onChange={(e) => setFormData({ ...formData, idNivel: e.target.value })}
                                    required
                                    className="form-control"
                                >
                                    <option value="">Seleccionar Año</option>
                                    {niveles.map((n) => (
                                        <option key={n.id} value={n.id}>
                                            {n.nombre}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Especialidad</label>
                                <select
                                    value={formData.idEspecialidad}
                                    onChange={(e) => setFormData({ ...formData, idEspecialidad: e.target.value })}
                                    className="form-control"
                                >
                                    <option value="">Bachillerato General</option>
                                    {especialidades
                                        .filter(e => e.nombreEspecialidad !== 'Bachillerato General')
                                        .map((e) => (
                                            <option key={e.idEspecialidad} value={e.idEspecialidad}>
                                                {e.nombreEspecialidad}
                                            </option>
                                        ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Seccion *</label>
                                <select
                                    value={formData.idSeccion}
                                    onChange={(e) => setFormData({ ...formData, idSeccion: e.target.value })}
                                    required
                                    className="form-control"
                                >
                                    <option value="">Seleccionar Seccion</option>
                                    {secciones.map((s) => (
                                        <option key={s.idSeccion} value={s.idSeccion}>
                                            Seccion {s.nombreSeccion}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Cupo Maximo</label>
                                <input
                                    type="number"
                                    value={formData.cupoMaximo}
                                    onChange={(e) => setFormData({ ...formData, cupoMaximo: e.target.value })}
                                    className="form-control"
                                    min="1"
                                />
                            </div>

                            <div className="form-group">
                                <label>Año Lectivo</label>
                                <input
                                    type="number"
                                    value={formData.anioLectivo}
                                    onChange={(e) => setFormData({ ...formData, anioLectivo: e.target.value })}
                                    className="form-control"
                                />
                            </div>

                            <div className="modal-buttons">
                                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>Cancelar</button>
                                <button type="submit" className="btn-primary">
                                    {editingClase ? 'Actualizar' : 'Crear'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default GestionClases;