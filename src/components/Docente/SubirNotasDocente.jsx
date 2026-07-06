import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';

const SubirNotasDocente = () => {
    const [clases, setClases] = useState([]);
    const [materias, setMaterias] = useState([]);
    const [estudiantes, setEstudiantes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedClase, setSelectedClase] = useState('');
    const [selectedMateria, setSelectedMateria] = useState('');
    const [notas, setNotas] = useState({});
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [periodo, setPeriodo] = useState(1);

    useEffect(() => {
        cargarClasesYMatematicas();
    }, []);

    useEffect(() => {
        if (selectedClase && selectedMateria) {
            cargarEstudiantesYNotas();
        }
    }, [selectedClase, selectedMateria]);

    const cargarClasesYMatematicas = async () => {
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

    const cargarEstudiantesYNotas = async () => {
        try {
            const estudiantesRes = await API.get(`/estudiantes/clase/${selectedClase}`);
            const estudiantesData = estudiantesRes.data || [];
            setEstudiantes(estudiantesData);

            const notasData = {};
            for (const e of estudiantesData) {
                try {
                    const notaRes = await API.get(`/resultados-periodos/estudiante/${e.idEstudiante}/materia/${selectedMateria}`);
                    const nota = notaRes.data?.find(n => n.idPeriodo === periodo);
                    notasData[e.idEstudiante] = nota?.notaAcumulada || null;
                } catch {
                    notasData[e.idEstudiante] = null;
                }
            }
            setNotas(notasData);
        } catch (error) {
            mostrarMensaje('Error al cargar estudiantes', 'error');
        }
    };

    const guardarNotas = async () => {
        try {
            for (const idEstudiante of Object.keys(notas)) {
                const valor = notas[idEstudiante];
                if (valor !== null && valor !== undefined) {
                    await API.post('/resultados-periodos', {
                        idEstudiante: parseInt(idEstudiante),
                        idMateria: parseInt(selectedMateria),
                        idClase: parseInt(selectedClase),
                        idPeriodo: periodo,
                        notaAcumulada: parseFloat(valor)
                    });
                }
            }
            mostrarMensaje('Notas guardadas correctamente', 'success');
        } catch (error) {
            mostrarMensaje('Error al guardar notas', 'error');
        }
    };

    const handleNotaChange = (idEstudiante, valor) => {
        setNotas(prev => ({
            ...prev,
            [idEstudiante]: valor === '' ? null : parseFloat(valor)
        }));
    };

    const mostrarMensaje = (texto, tipo) => {
        setMessage(texto);
        setMessageType(tipo);
        setTimeout(() => setMessage(''), 4000);
    };

    if (loading) {
        return (
            <DashboardLayout title="Subir Notas">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Subir Notas - Docente">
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
                        <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Clase</label>
                        <select
                            value={selectedClase}
                            onChange={(e) => setSelectedClase(e.target.value)}
                            className="form-control"
                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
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
                        <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Materia</label>
                        <select
                            value={selectedMateria}
                            onChange={(e) => setSelectedMateria(e.target.value)}
                            className="form-control"
                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                        >
                            <option value="">Seleccionar</option>
                            {materias.map(m => (
                                <option key={m.idMateria} value={m.idMateria}>
                                    {m.nombreMateria}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Periodo</label>
                        <select
                            value={periodo}
                            onChange={(e) => setPeriodo(parseInt(e.target.value))}
                            className="form-control"
                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                        >
                            <option value="1">Periodo 1</option>
                            <option value="2">Periodo 2</option>
                            <option value="3">Periodo 3</option>
                            <option value="4">Periodo 4</option>
                        </select>
                    </div>
                </div>
                <button className="btn-primary" onClick={guardarNotas} style={{ padding: '8px 16px', background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                    Guardar Notas
                </button>
            </div>

            {estudiantes.length > 0 && (
                <div className="card">
                    <h3>Notas de Estudiantes</h3>
                    <div className="table-responsive">
                        <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: '#f1f5f9' }}>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>#</th>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>Codigo</th>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>Estudiante</th>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>Nota</th>
                                </tr>
                            </thead>
                            <tbody>
                                {estudiantes.map((e, index) => (
                                    <tr key={e.idEstudiante} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                        <td style={{ padding: '8px' }}>{index + 1}</td>
                                        <td style={{ padding: '8px' }}>{e.codigoEstudiante}</td>
                                        <td style={{ padding: '8px' }}><strong>{e.nombres} {e.apellidos}</strong></td>
                                        <td style={{ padding: '4px' }}>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                max="10"
                                                value={notas[e.idEstudiante] !== null && notas[e.idEstudiante] !== undefined ? notas[e.idEstudiante] : ''}
                                                onChange={(ev) => handleNotaChange(e.idEstudiante, ev.target.value)}
                                                style={{
                                                    width: '80px',
                                                    padding: '4px 6px',
                                                    border: `2px solid ${notas[e.idEstudiante] !== null && notas[e.idEstudiante] !== undefined && notas[e.idEstudiante] >= 6 ? '#16a34a' : '#dc2626'}`,
                                                    borderRadius: '4px',
                                                    fontSize: '14px',
                                                    textAlign: 'center'
                                                }}
                                            />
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

export default SubirNotasDocente;