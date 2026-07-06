import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';
import * as XLSX from 'xlsx';

const GestionNotasRegistro = () => {
    const [clases, setClases] = useState([]);
    const [materias, setMaterias] = useState([]);
    const [periodos, setPeriodos] = useState([]);
    const [estudiantes, setEstudiantes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [filtros, setFiltros] = useState({
        idClase: '',
        idPeriodo: ''
    });
    const [notas, setNotas] = useState({});
    const [resumen, setResumen] = useState(null);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');

    useEffect(() => {
        cargarDatos();
    }, []);

    useEffect(() => {
        if (filtros.idClase && filtros.idPeriodo) {
            cargarNotas();
        }
    }, [filtros]);

    const cargarDatos = async () => {
        setLoading(true);
        try {
            const [clasesRes, materiasRes, periodosRes] = await Promise.all([
                API.get('/clases'),
                API.get('/materias'),
                API.get('/periodosacademicos')
            ]);
            setClases(clasesRes.data || []);
            setMaterias(materiasRes.data || []);
            setPeriodos(periodosRes.data || []);
        } catch (error) {
            mostrarMensaje('Error al cargar datos', 'error');
        } finally {
            setLoading(false);
        }
    };

    const cargarNotas = async () => {
        try {
            setLoading(true);
            const estudiantesRes = await API.get(`/estudiantes/clase/${filtros.idClase}`);
            const estudiantesData = estudiantesRes.data || [];
            setEstudiantes(estudiantesData);

            const notasData = {};
            const notasPromises = estudiantesData.map(async (e) => {
                const notasEstudiante = {};
                for (const materia of materias) {
                    try {
                        const notaRes = await API.get(`/resultados-periodos/estudiante/${e.idEstudiante}/materia/${materia.idMateria}`);
                        const nota = notaRes.data?.find(n => n.idPeriodo === parseInt(filtros.idPeriodo));
                        notasEstudiante[materia.idMateria] = nota?.notaAcumulada || null;
                    } catch {
                        notasEstudiante[materia.idMateria] = null;
                    }
                }
                notasData[e.idEstudiante] = notasEstudiante;
            });

            await Promise.all(notasPromises);
            setNotas(notasData);

            const totalEstudiantes = estudiantesData.length;
            const estudiantesConPromedio = [];

            Object.keys(notasData).forEach(idEstudiante => {
                const notasEstudiante = Object.values(notasData[idEstudiante]);
                const validas = notasEstudiante.filter(n => n !== null);
                const promedio = validas.length > 0 ? validas.reduce((s, n) => s + n, 0) / validas.length : 0;
                estudiantesConPromedio.push({ id: idEstudiante, promedio, notas: validas.length });
            });

            const totalNotas = estudiantesConPromedio.reduce((s, e) => s + e.notas, 0);
            const promedioGeneral = estudiantesConPromedio.length > 0
                ? estudiantesConPromedio.reduce((s, e) => s + e.promedio, 0) / estudiantesConPromedio.length
                : 0;

            setResumen({
                totalEstudiantes,
                totalNotas,
                promedioGeneral: promedioGeneral.toFixed(2),
                conNota: estudiantesConPromedio.filter(e => e.notas > 0).length,
                sinNota: totalEstudiantes - estudiantesConPromedio.filter(e => e.notas > 0).length
            });

        } catch (error) {
            mostrarMensaje('Error al cargar notas', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleNotaChange = async (idEstudiante, idMateria, nuevaNota) => {
        try {
            const valor = nuevaNota === '' ? null : parseFloat(nuevaNota);

            if (valor !== null && (isNaN(valor) || valor < 0 || valor > 10)) {
                mostrarMensaje('La nota debe estar entre 0 y 10', 'error');
                return;
            }

            setNotas(prev => ({
                ...prev,
                [idEstudiante]: {
                    ...(prev[idEstudiante] || {}),
                    [idMateria]: valor
                }
            }));

            await API.post('/resultados-periodos', {
                idEstudiante: parseInt(idEstudiante),
                idMateria: parseInt(idMateria),
                idClase: parseInt(filtros.idClase),
                idPeriodo: parseInt(filtros.idPeriodo),
                notaAcumulada: valor !== null ? valor : 0
            });

            mostrarMensaje('Nota guardada correctamente', 'success');
        } catch (error) {
            mostrarMensaje('Error al guardar nota', 'error');
            cargarNotas();
        }
    };

    const guardarTodas = async () => {
        setSaving(true);
        try {
            for (const idEstudiante of Object.keys(notas)) {
                for (const idMateria of Object.keys(notas[idEstudiante])) {
                    const valor = notas[idEstudiante][idMateria];
                    if (valor !== null) {
                        await API.post('/resultados-periodos', {
                            idEstudiante: parseInt(idEstudiante),
                            idMateria: parseInt(idMateria),
                            idClase: parseInt(filtros.idClase),
                            idPeriodo: parseInt(filtros.idPeriodo),
                            notaAcumulada: valor
                        });
                    }
                }
            }
            mostrarMensaje('Todas las notas guardadas correctamente', 'success');
            cargarNotas();
        } catch (error) {
            mostrarMensaje('Error al guardar notas', 'error');
        } finally {
            setSaving(false);
        }
    };

    const exportarExcel = () => {
        if (estudiantes.length === 0 || materias.length === 0) {
            mostrarMensaje('No hay datos para exportar', 'error');
            return;
        }

        const data = estudiantes.map(e => {
            const row = {
                'Codigo': e.codigoEstudiante,
                'Estudiante': `${e.nombres} ${e.apellidos}`
            };
            materias.forEach(m => {
                const nota = notas[e.idEstudiante]?.[m.idMateria];
                row[m.nombreMateria] = nota !== null ? nota : 'Sin registrar';
            });
            const notasEstudiante = Object.values(notas[e.idEstudiante] || {}).filter(n => n !== null);
            const promedio = notasEstudiante.length > 0 ? (notasEstudiante.reduce((s, n) => s + n, 0) / notasEstudiante.length).toFixed(2) : 'N/A';
            row['Promedio'] = promedio;
            return row;
        });

        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Notas');
        XLSX.writeFile(wb, `notas_${new Date().toISOString().split('T')[0]}.xlsx`);
        mostrarMensaje('Exportado a Excel', 'success');
    };

    const mostrarMensaje = (texto, tipo) => {
        setMessage(texto);
        setMessageType(tipo);
        setTimeout(() => setMessage(''), 4000);
    };

    if (loading) {
        return (
            <DashboardLayout title="Gestion de Notas">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Gestion de Notas - Registro Academico">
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
                <h3>Filtros</h3>
                <div className="form-row">
                    <div className="form-group">
                        <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Clase</label>
                        <select
                            value={filtros.idClase}
                            onChange={(e) => setFiltros({ ...filtros, idClase: e.target.value })}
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
                        <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Periodo</label>
                        <select
                            value={filtros.idPeriodo}
                            onChange={(e) => setFiltros({ ...filtros, idPeriodo: e.target.value })}
                            className="form-control"
                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                        >
                            <option value="">Seleccionar</option>
                            {periodos.map(p => (
                                <option key={p.idPeriodo} value={p.idPeriodo}>
                                    {p.nombre}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
                <button className="btn-primary" onClick={cargarNotas} style={{ padding: '8px 16px', background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                    Consultar
                </button>
            </div>

            {resumen && (
                <div className="card">
                    <h3>Cuadro Resumen</h3>
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-number">{resumen.totalEstudiantes}</div>
                            <div className="stat-label">Total Estudiantes</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-number" style={{ color: '#16a34a' }}>{resumen.conNota}</div>
                            <div className="stat-label">Con Nota</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-number" style={{ color: '#e67e22' }}>{resumen.sinNota}</div>
                            <div className="stat-label">Sin Nota</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-number" style={{ color: '#3b82f6' }}>{resumen.promedioGeneral}</div>
                            <div className="stat-label">Promedio General</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-number" style={{ color: '#8b5cf6' }}>{resumen.totalNotas}</div>
                            <div className="stat-label">Total Notas Registradas</div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                        <button className="btn-success" onClick={exportarExcel} style={{ padding: '8px 16px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                            Exportar Excel
                        </button>
                        <button className="btn-primary" onClick={guardarTodas} disabled={saving} style={{ padding: '8px 16px', background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                            {saving ? 'Guardando...' : 'Guardar Todas'}
                        </button>
                    </div>
                </div>
            )}

            {estudiantes.length > 0 && materias.length > 0 && (
                <div className="card">
                    <h3>Notas por Estudiante</h3>
                    <div className="table-responsive">
                        <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: '#f1f5f9' }}>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>#</th>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>Codigo</th>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>Estudiante</th>
                                    {materias.map(m => (
                                        <th key={m.idMateria} style={{ padding: '10px', textAlign: 'left', fontSize: '12px' }}>
                                            {m.nombreMateria}
                                        </th>
                                    ))}
                                    <th style={{ padding: '10px', textAlign: 'left' }}>Promedio</th>
                                </tr>
                            </thead>
                            <tbody>
                                {estudiantes.map((e, index) => {
                                    const notasEstudiante = Object.values(notas[e.idEstudiante] || {}).filter(n => n !== null);
                                    const promedio = notasEstudiante.length > 0 ? (notasEstudiante.reduce((s, n) => s + n, 0) / notasEstudiante.length).toFixed(2) : 'N/A';
                                    return (
                                        <tr key={e.idEstudiante} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                            <td style={{ padding: '8px' }}>{index + 1}</td>
                                            <td style={{ padding: '8px' }}>{e.codigoEstudiante}</td>
                                            <td style={{ padding: '8px' }}><strong>{e.nombres} {e.apellidos}</strong></td>
                                            {materias.map(m => {
                                                const nota = notas[e.idEstudiante]?.[m.idMateria];
                                                return (
                                                    <td key={m.idMateria} style={{ padding: '4px' }}>
                                                        <input
                                                            type="number"
                                                            step="0.01"
                                                            min="0"
                                                            max="10"
                                                            value={nota !== null ? nota : ''}
                                                            onChange={(ev) => handleNotaChange(e.idEstudiante, m.idMateria, ev.target.value)}
                                                            style={{
                                                                width: '70px',
                                                                padding: '4px 6px',
                                                                border: `2px solid ${nota !== null ? (nota >= 6 ? '#16a34a' : '#dc2626') : '#ddd'}`,
                                                                borderRadius: '4px',
                                                                fontSize: '13px',
                                                                textAlign: 'center',
                                                                backgroundColor: nota !== null ? (nota >= 6 ? '#f0fdf4' : '#fef2f2') : 'white'
                                                            }}
                                                        />
                                                    </td>
                                                );
                                            })}
                                            <td style={{ padding: '8px', fontWeight: 'bold', color: promedio !== 'N/A' && parseFloat(promedio) >= 6 ? '#16a34a' : '#dc2626' }}>
                                                {promedio}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default GestionNotasRegistro;