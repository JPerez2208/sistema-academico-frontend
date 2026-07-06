import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';

const CalificacionesDocente = () => {
    const [clases, setClases] = useState([]);
    const [estudiantes, setEstudiantes] = useState([]);
    const [materias, setMaterias] = useState([]);
    const [notas, setNotas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedClase, setSelectedClase] = useState('');
    const [selectedMateria, setSelectedMateria] = useState('');
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');

    useEffect(() => {
        cargarDatos();
    }, []);

    useEffect(() => {
        if (selectedClase && selectedMateria) {
            cargarNotas();
        }
    }, [selectedClase, selectedMateria]);

    const cargarDatos = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const docentesRes = await API.get('/docentes');
            const docente = docentesRes.data.find(d => d.codigoDocente === user?.codigo);

            if (docente) {
                const [clasesRes, materiasRes] = await Promise.all([
                    API.get(`/docentes/${docente.idDocente}/clases/${new Date().getFullYear()}`),
                    API.get(`/docentes/${docente.idDocente}/materias/${new Date().getFullYear()}`)
                ]);
                setClases(clasesRes.data || []);
                setMaterias(materiasRes.data || []);
            }
        } catch (error) {
            mostrarMensaje('Error al cargar datos', 'error');
        } finally {
            setLoading(false);
        }
    };

    const cargarNotas = async () => {
        try {
            const response = await API.get(`/estudiantes/clase/${selectedClase}`);
            const estudiantesData = response.data || [];
            setEstudiantes(estudiantesData);

            // Cargar notas de cada estudiante
            const notasPromises = estudiantesData.map(async (e) => {
                const notaRes = await API.get(`/resultados-periodos/estudiante/${e.idEstudiante}/materia/${selectedMateria}`);
                return {
                    estudiante: e,
                    nota: notaRes.data?.find(n => n.idEstudiante === e.idEstudiante)?.notaAcumulada || null
                };
            });

            const notasData = await Promise.all(notasPromises);
            setNotas(notasData);
        } catch (error) {
            mostrarMensaje('Error al cargar notas', 'error');
        }
    };

    const mostrarMensaje = (texto, tipo) => {
        setMessage(texto);
        setMessageType(tipo);
        setTimeout(() => setMessage(''), 3000);
    };

    const handleNotaChange = async (idEstudiante, nuevaNota) => {
        try {
            await API.post('/resultados-periodos', {
                idEstudiante,
                idMateria: parseInt(selectedMateria),
                idClase: parseInt(selectedClase),
                idPeriodo: 1, // Periodo actual
                notaAcumulada: parseFloat(nuevaNota)
            });
            mostrarMensaje('Nota actualizada correctamente', 'success');
            cargarNotas();
        } catch (error) {
            mostrarMensaje('Error al actualizar nota', 'error');
        }
    };

    if (loading) {
        return (
            <DashboardLayout title="Calificaciones">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Calificaciones - Docente">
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
                <h3>Seleccionar Clase y Materia</h3>
                <div className="form-row">
                    <div className="form-group">
                        <label>Clase</label>
                        <select
                            value={selectedClase}
                            onChange={(e) => setSelectedClase(e.target.value)}
                            className="form-control"
                        >
                            <option value="">Seleccionar</option>
                            {clases.map(c => (
                                <option key={c.idClase} value={c.idClase}>
                                    {c.nombreClase}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Materia</label>
                        <select
                            value={selectedMateria}
                            onChange={(e) => setSelectedMateria(e.target.value)}
                            className="form-control"
                        >
                            <option value="">Seleccionar</option>
                            {materias.map(m => (
                                <option key={m.idMateria} value={m.idMateria}>
                                    {m.nombreMateria}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {notas.length > 0 && (
                <div className="card">
                    <h3>Notas de Estudiantes</h3>
                    <div className="table-responsive">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Codigo</th>
                                    <th>Estudiante</th>
                                    <th>Nota</th>
                                    <th>Estado</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {notas.map((item, index) => (
                                    <tr key={index}>
                                        <td>{index + 1}</td>
                                        <td>{item.estudiante.codigoEstudiante}</td>
                                        <td>{item.estudiante.nombres} {item.estudiante.apellidos}</td>
                                        <td>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                max="10"
                                                value={item.nota || 0}
                                                onChange={(e) => handleNotaChange(item.estudiante.idEstudiante, e.target.value)}
                                                className="form-control"
                                                style={{ width: '80px', display: 'inline-block' }}
                                            />
                                        </td>
                                        <td>
                                            <span style={{
                                                padding: '4px 12px',
                                                borderRadius: '12px',
                                                fontSize: '12px',
                                                fontWeight: 'bold',
                                                backgroundColor: item.nota >= 6 ? '#dcfce7' : '#fee2e2',
                                                color: item.nota >= 6 ? '#15803d' : '#b91c1c'
                                            }}>
                                                {item.nota >= 6 ? 'Aprobado' : 'Reprobado'}
                                            </span>
                                        </td>
                                        <td>
                                            <button className="btn-success" onClick={() => {
                                                const nuevaNota = prompt('Ingrese la nueva nota (0-10):', item.nota || 0);
                                                if (nuevaNota !== null) {
                                                    handleNotaChange(item.estudiante.idEstudiante, nuevaNota);
                                                }
                                            }}>
                                                Editar
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default CalificacionesDocente;