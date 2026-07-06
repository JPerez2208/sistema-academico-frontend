import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';

const CertificadosRegistro = () => {
    const [estudiantes, setEstudiantes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedEstudiante, setSelectedEstudiante] = useState('');
    const [certificadoData, setCertificadoData] = useState(null);
    const [anioLectivo, setAnioLectivo] = useState(new Date().getFullYear());
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');

    useEffect(() => {
        cargarEstudiantes();
    }, []);

    const cargarEstudiantes = async () => {
        try {
            const response = await API.get('/estudiantes');
            setEstudiantes(response.data || []);
        } catch (error) {
            mostrarMensaje('Error al cargar estudiantes', 'error');
        } finally {
            setLoading(false);
        }
    };

    const mostrarMensaje = (texto, tipo) => {
        setMessage(texto);
        setMessageType(tipo);
        setTimeout(() => setMessage(''), 4000);
    };

    const generarCertificado = async () => {
        if (!selectedEstudiante) {
            mostrarMensaje('Seleccione un estudiante', 'error');
            return;
        }

        try {
            const response = await API.get(`/reportes/notas-estudiante/${selectedEstudiante}/${anioLectivo}`);
            const data = response.data || {};
            const notas = data.notas || [];
            const aprobadas = notas.filter(n => n.estadoMateria === 'Aprobado').length;
            const reprobadas = notas.filter(n => n.estadoMateria === 'Reprobado').length;
            const promedio = notas.length > 0 ? notas.reduce((s, n) => s + n.notaFinal, 0) / notas.length : 0;

            setCertificadoData({
                estudiante: data.estudiante || getEstudianteNombre(selectedEstudiante),
                codigo: data.codigo || getEstudianteCodigo(selectedEstudiante),
                anioLectivo: anioLectivo,
                promedio: promedio.toFixed(2),
                aprobadas,
                reprobadas,
                estado: promedio >= 6 ? 'PROMOVIDO' : 'NO PROMOVIDO',
                fecha: new Date().toLocaleDateString()
            });
            mostrarMensaje('Certificado generado correctamente', 'success');
        } catch (error) {
            mostrarMensaje('Error al generar certificado', 'error');
        }
    };

    const getEstudianteNombre = (id) => {
        const estudiante = estudiantes.find(e => e.idEstudiante === parseInt(id));
        return estudiante ? `${estudiante.nombres} ${estudiante.apellidos}` : '-';
    };

    const getEstudianteCodigo = (id) => {
        const estudiante = estudiantes.find(e => e.idEstudiante === parseInt(id));
        return estudiante ? estudiante.codigoEstudiante : '-';
    };

    if (loading) {
        return (
            <DashboardLayout title="Certificados">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Certificados de Promocion - Registro Academico">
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
                <h3>Generar Certificado de Promocion</h3>

                <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Estudiante</label>
                    <select
                        value={selectedEstudiante}
                        onChange={(e) => setSelectedEstudiante(e.target.value)}
                        className="form-control"
                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                    >
                        <option value="">Seleccionar Estudiante</option>
                        {estudiantes.map(e => (
                            <option key={e.idEstudiante} value={e.idEstudiante}>
                                {e.nombres} {e.apellidos} - {e.codigoEstudiante}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Año Lectivo</label>
                    <input
                        type="number"
                        value={anioLectivo}
                        onChange={(e) => setAnioLectivo(parseInt(e.target.value))}
                        className="form-control"
                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                    />
                </div>

                <button className="btn-primary" onClick={generarCertificado} style={{ padding: '8px 24px', background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                    Generar Certificado
                </button>
            </div>

            {certificadoData && (
                <div className="card" style={{ border: '2px solid #1e3a5f' }}>
                    <h3>Certificado de Promocion</h3>
                    <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                        <p><strong>Instituto Nacional de Apopa</strong></p>
                        <p><strong>Certificado de Promocion</strong></p>
                        <hr />
                        <p><strong>Estudiante:</strong> {certificadoData.estudiante}</p>
                        <p><strong>Codigo:</strong> {certificadoData.codigo}</p>
                        <p><strong>Año Lectivo:</strong> {certificadoData.anioLectivo}</p>
                        <p><strong>Promedio General:</strong> {certificadoData.promedio}</p>
                        <p><strong>Materias Aprobadas:</strong> {certificadoData.aprobadas}</p>
                        <p><strong>Materias Reprobadas:</strong> {certificadoData.reprobadas}</p>
                        <p><strong>Estado:</strong> <span style={{
                            padding: '4px 12px',
                            borderRadius: '12px',
                            fontSize: '14px',
                            fontWeight: 'bold',
                            backgroundColor: certificadoData.estado === 'PROMOVIDO' ? '#dcfce7' : '#fee2e2',
                            color: certificadoData.estado === 'PROMOVIDO' ? '#15803d' : '#b91c1c'
                        }}>
                            {certificadoData.estado}
                        </span></p>
                        <p><strong>Fecha:</strong> {certificadoData.fecha}</p>
                    </div>
                    <button className="btn-success" onClick={() => window.print()} style={{ marginTop: '1rem', padding: '8px 16px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                        Imprimir Certificado
                    </button>
                </div>
            )}
        </DashboardLayout>
    );
};

export default CertificadosRegistro;