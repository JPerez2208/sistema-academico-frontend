import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';

const GestionMatriculas = () => {
    const [aspirantes, setAspirantes] = useState([]);
    const [clases, setClases] = useState([]);
    const [cupos, setCupos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedAspirante, setSelectedAspirante] = useState(null);
    const [selectedClase, setSelectedClase] = useState('');
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [filterEspecialidad, setFilterEspecialidad] = useState('');

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        try {
            const [aspirantesRes, clasesRes, cuposRes] = await Promise.all([
                API.get('/aspirantes'),
                API.get('/clases'),
                API.get('/aspirantes/cupos')
            ]);
            const aprobados = aspirantesRes.data.filter(a => a.estadoSolicitud === 'Aprobado');
            setAspirantes(aprobados || []);
            setClases(clasesRes.data || []);
            setCupos(cuposRes.data || []);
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
        return especialidades[id] || 'Sin especialidad';
    };

    const handleMatricular = async () => {
        if (!selectedAspirante) {
            mostrarMensaje('Seleccione un aspirante', 'error');
            return;
        }
        if (!selectedClase) {
            mostrarMensaje('Seleccione una clase', 'error');
            return;
        }

        try {
            const clase = clases.find(c => c.idClase === parseInt(selectedClase));
            if (clase && clase.cupoActual >= clase.cupoMaximo) {
                mostrarMensaje('No hay cupos disponibles en esta clase', 'error');
                return;
            }

            console.log('Matriculando aspirante:', {
                idAspirante: selectedAspirante.idAspirante,
                notaExamen: selectedAspirante.notaExamen || 0,
                idEspecialidad: selectedAspirante.especialidadAspira || 1,
                seccion: clase?.seccion || 'A',
                idClaseAsignada: parseInt(selectedClase),
                aprobadoPor: 'Registro Academico'
            });

            const response = await API.put('/aspirantes/registrar-estudiante', {
                idAspirante: selectedAspirante.idAspirante,
                notaExamen: selectedAspirante.notaExamen || 0,
                idEspecialidad: selectedAspirante.especialidadAspira || 1,
                seccion: clase?.seccion || 'A',
                idClaseAsignada: parseInt(selectedClase),
                aprobadoPor: 'Registro Academico'
            });

            console.log('Respuesta:', response.data);
            mostrarMensaje('Matricula realizada exitosamente', 'success');
            setSelectedAspirante(null);
            setSelectedClase('');
            cargarDatos();
        } catch (error) {
            console.error('Error:', error);
            mostrarMensaje(error.response?.data?.mensaje || 'Error al matricular', 'error');
        }
    };

    const aspirantesFiltrados = aspirantes.filter(a => {
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            return (a.nombres?.toLowerCase().includes(term) ||
                a.apellidos?.toLowerCase().includes(term) ||
                a.nie?.toLowerCase().includes(term));
        }
        if (filterEspecialidad) {
            return a.especialidadAspira === parseInt(filterEspecialidad);
        }
        return true;
    });

    if (loading) {
        return (
            <DashboardLayout title="Matriculas">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Matriculas - Registro Academico">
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
                <h3>Nueva Matricula</h3>
                <div className="form-row">
                    <div className="form-group" style={{ flex: 1 }}>
                        <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Aspirante Aprobado</label>
                        <select
                            value={selectedAspirante?.idAspirante || ''}
                            onChange={(e) => {
                                const aspirante = aspirantes.find(a => a.idAspirante === parseInt(e.target.value));
                                setSelectedAspirante(aspirante || null);
                            }}
                            className="form-control"
                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                        >
                            <option value="">Seleccionar Aspirante</option>
                            {aspirantes.map((a) => (
                                <option key={a.idAspirante} value={a.idAspirante}>
                                    {a.nombres} {a.apellidos} - {a.nie}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group" style={{ flex: 1 }}>
                        <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Clase</label>
                        <select
                            value={selectedClase}
                            onChange={(e) => setSelectedClase(e.target.value)}
                            className="form-control"
                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                        >
                            <option value="">Seleccionar Clase</option>
                            {clases.map((c) => (
                                <option key={c.idClase} value={c.idClase}>
                                    {c.nombreClase} (Disponibles: {c.cupoMaximo - c.cupoActual})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group" style={{ flex: 0 }}>
                        <button className="btn-success" onClick={handleMatricular} style={{ marginTop: '22px', padding: '8px 24px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                            Matricular
                        </button>
                    </div>
                </div>

                {selectedAspirante && (
                    <div style={{ marginTop: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                        <p><strong>Aspirante:</strong> {selectedAspirante.nombres} {selectedAspirante.apellidos}</p>
                        <p><strong>NIE:</strong> {selectedAspirante.nie || '-'}</p>
                        <p><strong>Especialidad:</strong> {getEspecialidadNombre(selectedAspirante.especialidadAspira)}</p>
                        <p><strong>Nota Examen:</strong> {selectedAspirante.notaExamen || 'Pendiente'}</p>
                    </div>
                )}
            </div>

            <div className="card">
                <h3>Aspirantes Aprobados</h3>
                <div className="filters-row" style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                    <input
                        type="text"
                        placeholder="Buscar por nombre, NIE..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                        style={{ flex: 2, padding: '8px 12px', border: '1px solid #ddd', borderRadius: '6px' }}
                    />
                    <select
                        value={filterEspecialidad}
                        onChange={(e) => setFilterEspecialidad(e.target.value)}
                        className="filter-select"
                        style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: '6px' }}
                    >
                        <option value="">Todas las especialidades</option>
                        <option value="1">Administrativo Contable</option>
                        <option value="2">Desarrollo de Software</option>
                        <option value="3">Salud y Bienestar</option>
                        <option value="4">Electronica</option>
                        <option value="5">Bachillerato General</option>
                    </select>
                </div>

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
                            </tr>
                        </thead>
                        <tbody>
                            {aspirantesFiltrados.length === 0 ? (
                                <tr>
                                    <td colSpan="7" style={{ padding: '20px', textAlign: 'center' }}>
                                        No hay aspirantes aprobados disponibles
                                    </td>
                                </tr>
                            ) : (
                                aspirantesFiltrados.map((a) => (
                                    <tr key={a.idAspirante} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                        <td style={{ padding: '8px' }}>{a.idAspirante}</td>
                                        <td style={{ padding: '8px' }}><strong>{a.nombres}</strong></td>
                                        <td style={{ padding: '8px' }}>{a.apellidos}</td>
                                        <td style={{ padding: '8px' }}>{a.nie || '-'}</td>
                                        <td style={{ padding: '8px' }}>{a.notaExamen || '-'}</td>
                                        <td style={{ padding: '8px' }}>{getEspecialidadNombre(a.especialidadAspira)}</td>
                                        <td style={{ padding: '8px' }}>
                                            <span style={{
                                                padding: '4px 12px',
                                                borderRadius: '12px',
                                                fontSize: '12px',
                                                fontWeight: 'bold',
                                                backgroundColor: '#dcfce7',
                                                color: '#15803d'
                                            }}>
                                                Aprobado
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default GestionMatriculas;