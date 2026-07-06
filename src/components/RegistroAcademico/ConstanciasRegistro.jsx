import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';

const ConstanciasRegistro = () => {
    const [estudiantes, setEstudiantes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedEstudiante, setSelectedEstudiante] = useState('');
    const [constanciaData, setConstanciaData] = useState(null);
    const [tipoConstancia, setTipoConstancia] = useState('estudio');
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

    const generarConstancia = async () => {
        if (!selectedEstudiante) {
            mostrarMensaje('Seleccione un estudiante', 'error');
            return;
        }

        try {
            let endpoint = '';
            if (tipoConstancia === 'estudio') {
                endpoint = `/constancias/estudio/${selectedEstudiante}`;
            } else if (tipoConstancia === 'conducta') {
                endpoint = `/constancias/conducta/${selectedEstudiante}`;
            }

            const response = await API.get(endpoint);
            setConstanciaData(response.data);
            mostrarMensaje('Constancia generada correctamente', 'success');
        } catch (error) {
            mostrarMensaje('Error al generar constancia', 'error');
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
            <DashboardLayout title="Constancias">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Constancias de Estudio - Registro Academico">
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
                <h3>Generar Constancias</h3>

                <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Tipo de Constancia</label>
                    <select
                        value={tipoConstancia}
                        onChange={(e) => setTipoConstancia(e.target.value)}
                        className="form-control"
                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                    >
                        <option value="estudio">Constancia de Estudio</option>
                        <option value="conducta">Constancia de Conducta</option>
                    </select>
                </div>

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

                <button className="btn-primary" onClick={generarConstancia} style={{ padding: '8px 24px', background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                    Generar Constancia
                </button>
            </div>

            {constanciaData && (
                <div className="card" style={{ border: '2px solid #1e3a5f' }}>
                    <h3>Constancia Generada</h3>
                    <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                        <p><strong>Estudiante:</strong> {constanciaData.nombreCompleto}</p>
                        <p><strong>Codigo:</strong> {constanciaData.codigo}</p>
                        <p><strong>Clase:</strong> {constanciaData.clase || 'No asignada'}</p>
                        <p><strong>Fecha:</strong> {new Date(constanciaData.fecha).toLocaleDateString()}</p>
                        <p><strong>Tipo:</strong> {constanciaData.tipo}</p>
                        {constanciaData.calificacionConducta && (
                            <p><strong>Calificacion de Conducta:</strong> {constanciaData.calificacionConducta}</p>
                        )}
                    </div>
                    <button className="btn-success" onClick={() => window.print()} style={{ marginTop: '1rem', padding: '8px 16px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                        Imprimir Constancia
                    </button>
                </div>
            )}
        </DashboardLayout>
    );
};

export default ConstanciasRegistro;