import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';
import * as XLSX from 'xlsx';

const BoletaNotasRegistro = () => {
    const [estudiantes, setEstudiantes] = useState([]);
    const [clases, setClases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedClase, setSelectedClase] = useState('');
    const [selectedEstudiante, setSelectedEstudiante] = useState(null);
    const [notas, setNotas] = useState([]);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        try {
            const [estudiantesRes, clasesRes] = await Promise.all([
                API.get('/estudiantes'),
                API.get('/clases')
            ]);
            setEstudiantes(estudiantesRes.data || []);
            setClases(clasesRes.data || []);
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

    const cargarBoleta = async (idEstudiante) => {
        try {
            const response = await API.get(`/reportes/notas-estudiante/${idEstudiante}/${new Date().getFullYear()}`);
            const data = response.data || {};
            setSelectedEstudiante(data);
            setNotas(data.notas || []);
        } catch (error) {
            mostrarMensaje('Error al cargar boleta', 'error');
        }
    };

    const exportarBoleta = () => {
        if (notas.length === 0) {
            mostrarMensaje('No hay datos para exportar', 'error');
            return;
        }

        const data = notas.map(n => ({
            'Materia': n.nombreMateria,
            'Nota Final': n.notaFinal,
            'Estado': n.estadoMateria
        }));

        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Boleta');
        XLSX.writeFile(wb, `boleta_${selectedEstudiante?.codigo}_${new Date().getFullYear()}.xlsx`);
        mostrarMensaje('Boleta exportada', 'success');
    };

    const estudiantesFiltrados = estudiantes.filter(e => {
        if (selectedClase) {
            return e.idClase === parseInt(selectedClase);
        }
        return true;
    });

    if (loading) {
        return (
            <DashboardLayout title="Boletas y Constancias">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Boletas y Constancias - Registro Academico">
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
                        <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Clase</label>
                        <select
                            value={selectedClase}
                            onChange={(e) => setSelectedClase(e.target.value)}
                            className="form-control"
                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                        >
                            <option value="">Todas las clases</option>
                            {clases.map(c => (
                                <option key={c.idClase} value={c.idClase}>
                                    {c.nombreClase}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group" style={{ flex: 2 }}>
                        <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Estudiante</label>
                        <select
                            value={selectedEstudiante?.idEstudiante || ''}
                            onChange={(e) => {
                                const estudiante = estudiantes.find(s => s.idEstudiante === parseInt(e.target.value));
                                if (estudiante) {
                                    cargarBoleta(estudiante.idEstudiante);
                                }
                            }}
                            className="form-control"
                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                        >
                            <option value="">Seleccionar Estudiante</option>
                            {estudiantesFiltrados.map(e => (
                                <option key={e.idEstudiante} value={e.idEstudiante}>
                                    {e.nombres} {e.apellidos} - {e.codigoEstudiante}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {selectedEstudiante && (
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3>Boleta de Notas</h3>
                        <button className="btn-success" onClick={exportarBoleta}>
                            Exportar Excel
                        </button>
                    </div>

                    <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px', marginBottom: '1rem' }}>
                        <p><strong>Estudiante:</strong> {selectedEstudiante?.estudiante}</p>
                        <p><strong>Codigo:</strong> {selectedEstudiante?.codigo}</p>
                        <p><strong>Año Lectivo:</strong> {selectedEstudiante?.anioLectivo}</p>
                        <p><strong>Promedio General:</strong> {selectedEstudiante?.promedioGeneral || 0}</p>
                        <p><strong>Aprobadas:</strong> {selectedEstudiante?.materiasAprobadas || 0} | <strong>Reprobadas:</strong> {selectedEstudiante?.materiasReprobadas || 0}</p>
                    </div>

                    <div className="table-responsive">
                        <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: '#f1f5f9' }}>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>#</th>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>Materia</th>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>Nota Final</th>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>Estado</th>
                                </tr>
                            </thead>
                            <tbody>
                                {notas.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" style={{ padding: '20px', textAlign: 'center' }}>
                                            No hay notas registradas
                                        </td>
                                    </tr>
                                ) : (
                                    notas.map((n, index) => (
                                        <tr key={index} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                            <td style={{ padding: '8px' }}>{index + 1}</td>
                                            <td style={{ padding: '8px' }}>{n.nombreMateria}</td>
                                            <td style={{ padding: '8px' }}>
                                                <strong>{n.notaFinal}</strong>
                                            </td>
                                            <td style={{ padding: '8px' }}>
                                                <span style={{
                                                    padding: '4px 12px',
                                                    borderRadius: '12px',
                                                    fontSize: '12px',
                                                    fontWeight: 'bold',
                                                    backgroundColor: n.estadoMateria === 'Aprobado' ? '#dcfce7' : '#fee2e2',
                                                    color: n.estadoMateria === 'Aprobado' ? '#15803d' : '#b91c1c'
                                                }}>
                                                    {n.estadoMateria}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default BoletaNotasRegistro;