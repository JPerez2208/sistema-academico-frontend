import React, { useState } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';
import * as XLSX from 'xlsx';

const ImportarNotasRegistro = () => {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [preview, setPreview] = useState([]);
    const [resultados, setResultados] = useState(null);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');

    const mostrarMensaje = (texto, tipo) => {
        setMessage(texto);
        setMessageType(tipo);
        setTimeout(() => setMessage(''), 4000);
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            leerExcel(selectedFile);
        }
    };

    const leerExcel = (file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            const sheet = workbook.Sheets[workbook.SheetNames[0]];
            const jsonData = XLSX.utils.sheet_to_json(sheet);
            setPreview(jsonData.slice(0, 10));
        };
        reader.readAsArrayBuffer(file);
    };

    const descargarPlantilla = () => {
        const plantilla = [
            { CodigoEstudiante: '2026-00001-INA', Materia: 'Matematica', Nota: 8.5, Periodo: 1 },
            { CodigoEstudiante: '2026-00002-INA', Materia: 'Lenguaje', Nota: 7.0, Periodo: 1 }
        ];
        const ws = XLSX.utils.json_to_sheet(plantilla);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Notas');
        XLSX.writeFile(wb, 'plantilla_notas.xlsx');
        mostrarMensaje('Plantilla descargada', 'success');
    };

    const handleUpload = async () => {
        if (!file) {
            mostrarMensaje('Seleccione un archivo primero', 'error');
            return;
        }

        setLoading(true);
        const reader = new FileReader();
        reader.onload = async (e) => {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            const sheet = workbook.Sheets[workbook.SheetNames[0]];
            const notas = XLSX.utils.sheet_to_json(sheet);

            let exitosos = 0;
            let fallidos = 0;
            const errores = [];

            for (const nota of notas) {
                try {
                    const codigo = nota.CodigoEstudiante || nota.codigoEstudiante;
                    const materia = nota.Materia || nota.materia;
                    const notaValor = nota.Nota || nota.nota;
                    const periodo = nota.Periodo || nota.periodo || 1;

                    if (!codigo || !materia || !notaValor) {
                        fallidos++;
                        errores.push(`Faltan datos en fila: ${JSON.stringify(nota)}`);
                        continue;
                    }

                    const estudiantesRes = await API.get('/estudiantes');
                    const estudiante = estudiantesRes.data.find(e => e.codigoEstudiante === codigo);
                    if (!estudiante) {
                        fallidos++;
                        errores.push(`Estudiante no encontrado: ${codigo}`);
                        continue;
                    }

                    const materiasRes = await API.get('/materias');
                    const materiaObj = materiasRes.data.find(m => m.nombreMateria === materia);
                    if (!materiaObj) {
                        fallidos++;
                        errores.push(`Materia no encontrada: ${materia}`);
                        continue;
                    }

                    await API.post('/resultados-periodos', {
                        idEstudiante: estudiante.idEstudiante,
                        idMateria: materiaObj.idMateria,
                        idClase: estudiante.idClase || 1,
                        idPeriodo: parseInt(periodo),
                        notaAcumulada: parseFloat(notaValor)
                    });
                    exitosos++;
                } catch (error) {
                    fallidos++;
                    errores.push(`${nota.CodigoEstudiante || nota.codigoEstudiante}: ${error.response?.data?.mensaje || error.message}`);
                }
            }

            setResultados({ exitosos, fallidos, errores });
            setLoading(false);
            if (fallidos === 0) {
                mostrarMensaje(`Todas las notas importadas correctamente (${exitosos} registros)`, 'success');
            } else {
                mostrarMensaje(`${exitosos} importados, ${fallidos} fallidos`, 'error');
            }
        };
        reader.readAsArrayBuffer(file);
    };

    return (
        <DashboardLayout title="Importacion de Notas">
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
                <h3>Importar Notas desde Excel</h3>
                <p className="info-text">Puede cargar un archivo Excel con las notas de los estudiantes.</p>

                <div style={{ marginBottom: '1rem' }}>
                    <button className="btn-secondary" onClick={descargarPlantilla} style={{ padding: '8px 16px', background: '#e5e7eb', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                        Descargar Plantilla
                    </button>
                </div>

                <div className="form-group">
                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Seleccionar Archivo Excel</label>
                    <input type="file" accept=".xlsx, .xls" onChange={handleFileChange} className="form-control" style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }} />
                </div>

                {preview.length > 0 && (
                    <div style={{ marginTop: '1rem' }}>
                        <h4>Vista Previa (primeros 10 registros)</h4>
                        <div className="table-responsive">
                            <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ background: '#f1f5f9' }}>
                                        {Object.keys(preview[0]).map(key => (
                                            <th key={key} style={{ padding: '10px', textAlign: 'left' }}>{key}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {preview.map((row, i) => (
                                        <tr key={i} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                            {Object.values(row).map((val, j) => (
                                                <td key={j} style={{ padding: '8px' }}>{val}</td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                <button className="btn-primary" onClick={handleUpload} disabled={loading} style={{ marginTop: '1rem', padding: '8px 24px', background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                    {loading ? 'Cargando...' : 'Importar Notas'}
                </button>

                {resultados && (
                    <div style={{ marginTop: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                        <h4>Resultado de la Importacion</h4>
                        <p>Exitosos: {resultados.exitosos}</p>
                        <p>Fallidos: {resultados.fallidos}</p>
                        {resultados.errores.length > 0 && (
                            <div>
                                <strong>Errores:</strong>
                                <ul>{resultados.errores.map((e, i) => <li key={i}>{e}</li>)}</ul>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default ImportarNotasRegistro;