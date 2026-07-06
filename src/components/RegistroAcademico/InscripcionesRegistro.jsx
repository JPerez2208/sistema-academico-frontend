import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import { getAspirantes, registrarEstudiante } from '../../services/aspirantesService';
import { getClases } from '../../services/clasesService';

const InscripcionesRegistro = () => {
    const [aspirantes, setAspirantes] = useState([]);
    const [clases, setClases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [selectedAspirante, setSelectedAspirante] = useState(null);

    const [formData, setFormData] = useState({
        idAspirante: '',
        idClase: '',
        tipoInscripcion: 'Nuevo Ingreso',
        numeroExpediente: '',
        numeroCarnet: '',
        fechaMatricula: new Date().toISOString().split('T')[0],
        documentosPresentados: '',
        observacionesInscripcion: '',
        telefono: '',
        telefonoFijo: '',
        telefonoEmergencia: '',
        nombreContactoEmergencia: '',
        parentescoEmergencia: '',
        direccion: '',
        tipoSangre: '',
        alergias: '',
        enfermedadesCronicas: '',
        medicamentos: '',
        discapacidad: false,
        tipoDiscapacidad: '',
        nombrePadre: '',
        duiPadre: '',
        telefonoPadre: '',
        ocupacionPadre: '',
        nombreMadre: '',
        duiMadre: '',
        telefonoMadre: '',
        ocupacionMadre: '',
        nombreEncargado: '',
        telefonoEncargado: '',
        parentescoEncargado: ''
    });

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        setLoading(true);
        try {
            const [aspirantesRes, clasesRes] = await Promise.all([
                getAspirantes(),
                getClases()
            ]);
            const aprobados = aspirantesRes.filter(a =>
                a.estadoSolicitud === 'Aprobado' && !a.idEstudianteGenerado
            );
            setAspirantes(aprobados);
            setClases(clasesRes);
        } catch (error) {
            console.error('Error:', error);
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

    const abrirModalInscripcion = (aspirante) => {
        setSelectedAspirante(aspirante);
        setFormData({
            idAspirante: aspirante.idAspirante,
            idClase: '',
            tipoInscripcion: 'Nuevo Ingreso',
            numeroExpediente: `EXP-${new Date().getFullYear()}-${aspirante.idAspirante}`,
            numeroCarnet: '',
            fechaMatricula: new Date().toISOString().split('T')[0],
            documentosPresentados: '',
            observacionesInscripcion: '',
            telefono: aspirante.telefono || '',
            telefonoFijo: '',
            telefonoEmergencia: '',
            nombreContactoEmergencia: '',
            parentescoEmergencia: '',
            direccion: '',
            tipoSangre: '',
            alergias: '',
            enfermedadesCronicas: '',
            medicamentos: '',
            discapacidad: false,
            tipoDiscapacidad: '',
            nombrePadre: aspirante.nombrePadre || '',
            duiPadre: aspirante.duiPadre || '',
            telefonoPadre: aspirante.telefonoPadre || '',
            ocupacionPadre: aspirante.ocupacionPadre || '',
            nombreMadre: aspirante.nombreMadre || '',
            duiMadre: aspirante.duiMadre || '',
            telefonoMadre: aspirante.telefonoMadre || '',
            ocupacionMadre: aspirante.ocupacionMadre || '',
            nombreEncargado: aspirante.nombreEncargado || '',
            telefonoEncargado: aspirante.telefonoEncargado || '',
            parentescoEncargado: aspirante.parentescoEncargado || ''
        });
        setShowModal(true);
    };

    const handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormData({ ...formData, [e.target.name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        if (!formData.idClase) {
            mostrarMensaje('Seleccione una clase', 'error');
            setLoading(false);
            return;
        }

        try {
            await registrarEstudiante({
                idAspirante: parseInt(formData.idAspirante),
                notaExamen: selectedAspirante.notaExamen || 0,
                idEspecialidad: selectedAspirante.especialidadAspira || 1,
                seccion: clases.find(c => c.idClase === parseInt(formData.idClase))?.seccion || 'A',
                idClaseAsignada: parseInt(formData.idClase),
                aprobadoPor: 'Registro Academico',
                // Datos de contacto
                telefono: formData.telefono,
                telefonoFijo: formData.telefonoFijo,
                telefonoEmergencia: formData.telefonoEmergencia,
                nombreContactoEmergencia: formData.nombreContactoEmergencia,
                parentescoEmergencia: formData.parentescoEmergencia,
                direccion: formData.direccion,
                // Datos de salud
                tipoSangre: formData.tipoSangre,
                alergias: formData.alergias,
                enfermedadesCronicas: formData.enfermedadesCronicas,
                medicamentos: formData.medicamentos,
                discapacidad: formData.discapacidad,
                tipoDiscapacidad: formData.tipoDiscapacidad,
                // Datos de padres
                nombrePadre: formData.nombrePadre,
                duiPadre: formData.duiPadre,
                telefonoPadre: formData.telefonoPadre,
                ocupacionPadre: formData.ocupacionPadre,
                nombreMadre: formData.nombreMadre,
                duiMadre: formData.duiMadre,
                telefonoMadre: formData.telefonoMadre,
                ocupacionMadre: formData.ocupacionMadre,
                nombreEncargado: formData.nombreEncargado,
                telefonoEncargado: formData.telefonoEncargado,
                parentescoEncargado: formData.parentescoEncargado,
                // Datos de inscripcion
                numeroExpediente: formData.numeroExpediente,
                numeroCarnet: formData.numeroCarnet,
                tipoInscripcion: formData.tipoInscripcion,
                fechaMatricula: formData.fechaMatricula,
                documentosPresentados: formData.documentosPresentados,
                observacionesInscripcion: formData.observacionesInscripcion
            });

            mostrarMensaje(`${selectedAspirante.nombres} ${selectedAspirante.apellidos} inscrito correctamente`, 'success');
            setShowModal(false);
            cargarDatos();
        } catch (error) {
            console.error('Error:', error);
            mostrarMensaje(error.response?.data?.mensaje || 'Error al inscribir aspirante', 'error');
        } finally {
            setLoading(false);
        }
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

    if (loading) {
        return (
            <DashboardLayout title="Inscripciones">
                <div className="loading">Cargando datos...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Inscripciones - Matricula">
            {message && (
                <div style={{
                    padding: '0.75rem',
                    borderRadius: '8px',
                    marginBottom: '1rem',
                    backgroundColor: messageType === 'success' ? '#dcfce7' : '#fee2e2',
                    color: messageType === 'success' ? '#15803d' : '#b91c1c',
                    border: messageType === 'success' ? '1px solid #bbf7d0' : '1px solid #fecaca'
                }}>
                    {message}
                </div>
            )}

            <div className="card">
                <h3>Aspirantes Aprobados Pendientes de Inscripcion</h3>

                {aspirantes.length === 0 ? (
                    <div className="no-data-card">
                        <p>No hay aspirantes aprobados pendientes de inscripcion.</p>
                        <p>Los aspirantes aprobados por Direccion apareceran aqui.</p>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Nombres</th>
                                    <th>Apellidos</th>
                                    <th>NIE</th>
                                    <th>Correo</th>
                                    <th>Especialidad</th>
                                    <th>Nota</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {aspirantes.map(a => (
                                    <tr key={a.idAspirante}>
                                        <td>{a.idAspirante}</td>
                                        <td><strong>{a.nombres}</strong></td>
                                        <td>{a.apellidos}</td>
                                        <td>{a.nie || '-'}</td>
                                        <td>{a.correo || '-'}</td>
                                        <td>{getEspecialidadNombre(a.especialidadAspira)}</td>
                                        <td>{a.notaExamen || '-'}</td>
                                        <td>
                                            <button
                                                className="btn-primary"
                                                onClick={() => abrirModalInscripcion(a)}
                                            >
                                                Realizar Inscripcion
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal de Inscripcion */}
            {showModal && selectedAspirante && (
                <div className="modal-overlay">
                    <div className="modal-container" style={{ maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <div className="modal-header">
                            <h3>Inscripcion de Estudiante</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>X</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            {/* Informacion del Aspirante */}
                            <div className="form-section">
                                <h4>Informacion del Aspirante</h4>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Nombres</label>
                                        <input type="text" value={`${selectedAspirante.nombres} ${selectedAspirante.apellidos}`} disabled className="form-control" />
                                    </div>
                                    <div className="form-group">
                                        <label>NIE</label>
                                        <input type="text" value={selectedAspirante.nie || ''} disabled className="form-control" />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Correo Electronico</label>
                                        <input type="text" value={selectedAspirante.correo || ''} disabled className="form-control" />
                                    </div>
                                    <div className="form-group">
                                        <label>Telefono</label>
                                        <input type="text" value={selectedAspirante.telefono || ''} disabled className="form-control" />
                                    </div>
                                </div>
                            </div>

                            {/* Datos Academicos */}
                            <div className="form-section">
                                <h4>Datos Academicos</h4>
                                <div className="form-group">
                                    <label>Clase / Seccion *</label>
                                    <select name="idClase" value={formData.idClase} onChange={handleChange} required className="form-control">
                                        <option value="">Seleccionar Clase</option>
                                        {clases.map(c => (
                                            <option key={c.idClase} value={c.idClase}>
                                                {c.nombreClase} - Seccion {c.seccion}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Tipo de Inscripcion</label>
                                        <select name="tipoInscripcion" value={formData.tipoInscripcion} onChange={handleChange} className="form-control">
                                            <option value="Nuevo Ingreso">Nuevo Ingreso</option>
                                            <option value="Regular">Regular</option>
                                            <option value="Repitente">Repitente</option>
                                            <option value="Traslado">Traslado</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Fecha de Matricula</label>
                                        <input type="date" name="fechaMatricula" value={formData.fechaMatricula} onChange={handleChange} className="form-control" />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Numero de Expediente</label>
                                        <input type="text" name="numeroExpediente" value={formData.numeroExpediente} onChange={handleChange} className="form-control" />
                                    </div>
                                    <div className="form-group">
                                        <label>Numero de Carnet</label>
                                        <input type="text" name="numeroCarnet" value={formData.numeroCarnet} onChange={handleChange} className="form-control" />
                                    </div>
                                </div>
                            </div>

                            {/* Datos de Contacto */}
                            <div className="form-section">
                                <h4>Datos de Contacto</h4>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Direccion</label>
                                        <input type="text" name="direccion" value={formData.direccion} onChange={handleChange} className="form-control" />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Telefono Fijo</label>
                                        <input type="text" name="telefonoFijo" value={formData.telefonoFijo} onChange={handleChange} className="form-control" />
                                    </div>
                                    <div className="form-group">
                                        <label>Telefono Movil</label>
                                        <input type="text" name="telefono" value={formData.telefono} onChange={handleChange} className="form-control" />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Contacto de Emergencia</label>
                                        <input type="text" name="nombreContactoEmergencia" value={formData.nombreContactoEmergencia} onChange={handleChange} className="form-control" placeholder="Nombre" />
                                    </div>
                                    <div className="form-group">
                                        <label>Parentesco</label>
                                        <input type="text" name="parentescoEmergencia" value={formData.parentescoEmergencia} onChange={handleChange} className="form-control" />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Telefono de Emergencia</label>
                                        <input type="text" name="telefonoEmergencia" value={formData.telefonoEmergencia} onChange={handleChange} className="form-control" />
                                    </div>
                                </div>
                            </div>

                            {/* Datos de Padres */}
                            <div className="form-section">
                                <h4>Datos del Padre</h4>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Nombre Completo</label>
                                        <input type="text" name="nombrePadre" value={formData.nombrePadre} onChange={handleChange} className="form-control" />
                                    </div>
                                    <div className="form-group">
                                        <label>DUI</label>
                                        <input type="text" name="duiPadre" value={formData.duiPadre} onChange={handleChange} className="form-control" />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Telefono</label>
                                        <input type="text" name="telefonoPadre" value={formData.telefonoPadre} onChange={handleChange} className="form-control" />
                                    </div>
                                    <div className="form-group">
                                        <label>Ocupacion</label>
                                        <input type="text" name="ocupacionPadre" value={formData.ocupacionPadre} onChange={handleChange} className="form-control" />
                                    </div>
                                </div>
                            </div>

                            <div className="form-section">
                                <h4>Datos de la Madre</h4>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Nombre Completo</label>
                                        <input type="text" name="nombreMadre" value={formData.nombreMadre} onChange={handleChange} className="form-control" />
                                    </div>
                                    <div className="form-group">
                                        <label>DUI</label>
                                        <input type="text" name="duiMadre" value={formData.duiMadre} onChange={handleChange} className="form-control" />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Telefono</label>
                                        <input type="text" name="telefonoMadre" value={formData.telefonoMadre} onChange={handleChange} className="form-control" />
                                    </div>
                                    <div className="form-group">
                                        <label>Ocupacion</label>
                                        <input type="text" name="ocupacionMadre" value={formData.ocupacionMadre} onChange={handleChange} className="form-control" />
                                    </div>
                                </div>
                            </div>

                            <div className="form-section">
                                <h4>Datos del Encargado (si aplica)</h4>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Nombre Completo</label>
                                        <input type="text" name="nombreEncargado" value={formData.nombreEncargado} onChange={handleChange} className="form-control" />
                                    </div>
                                    <div className="form-group">
                                        <label>Parentesco</label>
                                        <input type="text" name="parentescoEncargado" value={formData.parentescoEncargado} onChange={handleChange} className="form-control" />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Telefono</label>
                                        <input type="text" name="telefonoEncargado" value={formData.telefonoEncargado} onChange={handleChange} className="form-control" />
                                    </div>
                                </div>
                            </div>

                            {/* Datos de Salud */}
                            <div className="form-section">
                                <h4>Datos de Salud</h4>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Tipo de Sangre</label>
                                        <select name="tipoSangre" value={formData.tipoSangre} onChange={handleChange} className="form-control">
                                            <option value="">Seleccionar</option>
                                            <option value="A+">A+</option>
                                            <option value="A-">A-</option>
                                            <option value="B+">B+</option>
                                            <option value="B-">B-</option>
                                            <option value="AB+">AB+</option>
                                            <option value="AB-">AB-</option>
                                            <option value="O+">O+</option>
                                            <option value="O-">O-</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>Alergias</label>
                                    <textarea name="alergias" value={formData.alergias} onChange={handleChange} rows="2" className="form-control" placeholder="Ej: Penicilina, Polen, etc." />
                                </div>
                                <div className="form-group">
                                    <label>Enfermedades Cronicas</label>
                                    <textarea name="enfermedadesCronicas" value={formData.enfermedadesCronicas} onChange={handleChange} rows="2" className="form-control" placeholder="Ej: Asma, Diabetes, Hipertension, etc." />
                                </div>
                                <div className="form-group">
                                    <label>Medicamentos</label>
                                    <textarea name="medicamentos" value={formData.medicamentos} onChange={handleChange} rows="2" className="form-control" placeholder="Medicamentos que toma actualmente" />
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>
                                            <input type="checkbox" name="discapacidad" checked={formData.discapacidad} onChange={handleChange} />
                                            {' '}¿Posee alguna discapacidad?
                                        </label>
                                    </div>
                                </div>
                                {formData.discapacidad && (
                                    <div className="form-group">
                                        <label>Tipo de Discapacidad</label>
                                        <input type="text" name="tipoDiscapacidad" value={formData.tipoDiscapacidad} onChange={handleChange} className="form-control" />
                                    </div>
                                )}
                            </div>

                            {/* Documentos */}
                            <div className="form-section">
                                <h4>Documentos y Observaciones</h4>
                                <div className="form-group">
                                    <label>Documentos Presentados</label>
                                    <textarea name="documentosPresentados" value={formData.documentosPresentados} onChange={handleChange} rows="3" className="form-control" placeholder="Lista de documentos entregados: Partida de nacimiento, Certificado de notas, etc." />
                                </div>
                                <div className="form-group">
                                    <label>Observaciones</label>
                                    <textarea name="observacionesInscripcion" value={formData.observacionesInscripcion} onChange={handleChange} rows="2" className="form-control" placeholder="Observaciones adicionales..." />
                                </div>
                            </div>

                            <div className="modal-buttons">
                                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>
                                    Cancelar
                                </button>
                                <button type="submit" className="btn-primary" disabled={loading}>
                                    {loading ? 'Procesando...' : 'Confirmar Inscripcion'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default InscripcionesRegistro;