import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';

const dias = ['Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes'];
const horas = ['7:00', '8:00', '9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00'];

const GenerarHorarios = () => {
    const [clases, setClases] = useState([]);
    const [materias, setMaterias] = useState([]);
    const [docentes, setDocentes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedClase, setSelectedClase] = useState('');
    const [horario, setHorario] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [selectedCelda, setSelectedCelda] = useState(null);
    const [formData, setFormData] = useState({
        idMateria: '',
        idDocente: '',
        aula: ''
    });

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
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
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const cargarHorario = async () => {
        if (!selectedClase) return;
        setLoading(true);
        try {
            const response = await API.get(`/horarios/clase/${selectedClase}`);
            setHorario(response.data || []);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const agregarHorario = async (e) => {
        e.preventDefault();
        try {
            await API.post('/horarios', {
                idClase: selectedClase,
                idMateria: parseInt(formData.idMateria),
                idDocente: parseInt(formData.idDocente),
                diaSemana: selectedCelda.dia,
                horaInicio: selectedCelda.hora,
                horaFin: calcularHoraFin(selectedCelda.hora),
                aula: formData.aula,
                anioLectivo: new Date().getFullYear()
            });
            alert('Horario agregado correctamente');
            setShowModal(false);
            cargarHorario();
            setFormData({ idMateria: '', idDocente: '', aula: '' });
        } catch (error) {
            alert('Error al agregar horario');
        }
    };

    const calcularHoraFin = (horaInicio) => {
        const [h, m] = horaInicio.split(':');
        const nuevaHora = parseInt(h) + 1;
        return `${nuevaHora.toString().padStart(2, '0')}:${m}`;
    };

    const eliminarHorario = async (id) => {
        if (window.confirm('Eliminar este horario?')) {
            try {
                await API.delete(`/horarios/${id}`);
                cargarHorario();
            } catch (error) {
                alert('Error al eliminar');
            }
        }
    };

    const obtenerMateria = (id) => {
        const materia = materias.find(m => m.idMateria === id);
        return materia ? materia.nombreMateria : '-';
    };

    const obtenerDocente = (id) => {
        const docente = docentes.find(d => d.idDocente === id);
        return docente ? `${docente.nombres} ${docente.apellidos}` : '-';
    };

    if (loading) {
        return (
            <DashboardLayout title="Generar Horarios">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Generar Horarios">
            <div className="card">
                <div className="form-row">
                    <div className="form-group">
                        <label>Seleccionar Clase</label>
                        <select value={selectedClase} onChange={(e) => setSelectedClase(e.target.value)} className="form-control">
                            <option value="">Seleccionar clase</option>
                            {clases.map(c => (<option key={c.idClase} value={c.idClase}>{c.nombreClase} - Seccion {c.seccion}</option>))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>&nbsp;</label>
                        <button className="btn-primary" onClick={cargarHorario}>Cargar Horario</button>
                    </div>
                </div>
            </div>

            {selectedClase && (
                <div className="card">
                    <h3>Horario de Clase</h3>
                    <div className="table-responsive">
                        <table className="horario-table">
                            <thead>
                                <tr><th>Hora</th>{dias.map(dia => <th key={dia}>{dia}</th>)}</tr>
                            </thead>
                            <tbody>
                                {horas.map(hora => (
                                    <tr key={hora}>
                                        <td className="hora-columna">{hora}</td>
                                        {dias.map(dia => {
                                            const clase = horario.find(h => h.diaSemana === dia && h.horaInicio === hora);
                                            return (
                                                <td key={`${dia}-${hora}`} className={clase ? 'celda-ocupada' : 'celda-vacia'} onClick={() => {
                                                    if (!clase) {
                                                        setSelectedCelda({ dia, hora });
                                                        setShowModal(true);
                                                    }
                                                }}>
                                                    {clase ? (
                                                        <div>
                                                            <strong>{obtenerMateria(clase.idMateria)}</strong>
                                                            <small>{obtenerDocente(clase.idDocente)}</small>
                                                            <small>Aula: {clase.aula}</small>
                                                            <button className="btn-danger-small" onClick={() => eliminarHorario(clase.idHorario)}>X</button>
                                                        </div>
                                                    ) : '+'}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-container">
                        <div className="modal-header"><h3>Agregar Horario</h3><button className="modal-close" onClick={() => setShowModal(false)}>×</button></div>
                        <form onSubmit={agregarHorario}>
                            <div className="form-group"><label>Materia</label><select value={formData.idMateria} onChange={(e) => setFormData({ ...formData, idMateria: e.target.value })} required className="form-control"><option value="">Seleccionar</option>{materias.map(m => (<option key={m.idMateria} value={m.idMateria}>{m.nombreMateria}</option>))}</select></div>
                            <div className="form-group"><label>Docente</label><select value={formData.idDocente} onChange={(e) => setFormData({ ...formData, idDocente: e.target.value })} required className="form-control"><option value="">Seleccionar</option>{docentes.map(d => (<option key={d.idDocente} value={d.idDocente}>{d.nombres} {d.apellidos}</option>))}</select></div>
                            <div className="form-group"><label>Aula</label><input type="text" value={formData.aula} onChange={(e) => setFormData({ ...formData, aula: e.target.value })} required className="form-control" placeholder="Ej: A-101" /></div>
                            <div className="modal-buttons"><button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>Cancelar</button><button type="submit" className="btn-primary">Guardar</button></div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default GenerarHorarios;