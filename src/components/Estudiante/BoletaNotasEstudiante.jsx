import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';
import * as XLSX from 'xlsx';

const BoletaNotasEstudiante = () => {
    const [boleta, setBoleta] = useState(null);
    const [loading, setLoading] = useState(true);
    const [anioLectivo, setAnioLectivo] = useState(new Date().getFullYear());

    useEffect(() => {
        cargarBoleta();
    }, [anioLectivo]);

    const cargarBoleta = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const estudiantesRes = await API.get('/estudiantes');
            const estudiante = estudiantesRes.data.find(e => e.codigoEstudiante === user?.codigo);

            if (estudiante) {
                const response = await API.get(`/reportes/notas-estudiante/${estudiante.idEstudiante}/${anioLectivo}`);
                setBoleta(response.data || null);
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const exportarExcel = () => {
        if (!boleta || !boleta.notas) {
            alert('No hay datos para exportar');
            return;
        }

        const data = boleta.notas.map(n => ({
            'Materia': n.nombreMateria,
            'Nota': n.notaFinal,
            'Estado': n.estadoMateria
        }));

        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Boleta');
        XLSX.writeFile(wb, `boleta_${boleta.codigo}_${anioLectivo}.xlsx`);
    };

    if (loading) {
        return (
            <DashboardLayout title="Boleta de Notas">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    if (!boleta) {
        return (
            <DashboardLayout title="Boleta de Notas">
                <div className="card">
                    <p>No se encontraron notas para este estudiante.</p>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Boleta de Notas">
            <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <h3>Boleta de Notas</h3>
                        <p><strong>Estudiante:</strong> {boleta.estudiante}</p>
                        <p><strong>Codigo:</strong> {boleta.codigo}</p>
                        <p><strong>Año Lectivo:</strong> {boleta.anioLectivo}</p>
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Año</label>
                        <select
                            value={anioLectivo}
                            onChange={(e) => setAnioLectivo(parseInt(e.target.value))}
                            className="form-control"
                            style={{ display: 'inline-block', width: '100px' }}
                        >
                            <option value={new Date().getFullYear()}>{new Date().getFullYear()}</option>
                            <option value={new Date().getFullYear() - 1}>{new Date().getFullYear() - 1}</option>
                            <option value={new Date().getFullYear() - 2}>{new Date().getFullYear() - 2}</option>
                        </select>
                    </div>
                </div>

                <div className="table-responsive">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Materia</th>
                                <th>Nota Final</th>
                                <th>Estado</th>
                            </tr>
                        </thead>
                        <tbody>
                            {boleta.notas?.map((n, index) => (
                                <tr key={index}>
                                    <td>{index + 1}</td>
                                    <td>{n.nombreMateria}</td>
                                    <td><strong>{n.notaFinal}</strong></td>
                                    <td>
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
                            ))}
                        </tbody>
                        <tfoot>
                            <tr>
                                <td colSpan="1"><strong>Promedio General</strong></td>
                                <td><strong>{boleta.promedioGeneral}</strong></td>
                                <td colSpan="2">
                                    <strong>Aprobadas: {boleta.materiasAprobadas} | Reprobadas: {boleta.materiasReprobadas}</strong>
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                <button className="btn-success" onClick={exportarExcel}>
                    Exportar a Excel
                </button>
            </div>
        </DashboardLayout>
    );
};

export default BoletaNotasEstudiante;