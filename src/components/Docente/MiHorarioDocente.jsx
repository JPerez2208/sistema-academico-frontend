import React, { useState, useEffect } from 'react';
import DashboardLayout from '../Layout/DashboardLayout';
import API from '../../services/api';

const MiHorarioDocente = () => {
    const [horario, setHorario] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');

    const diasSemana = ['Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes'];
    const horas = ['7:00', '8:00', '9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];

    useEffect(() => {
        cargarHorario();
    }, []);

    const cargarHorario = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const docentesRes = await API.get('/docentes');
            const docente = docentesRes.data.find(d => d.codigoDocente === user?.codigo);

            if (docente) {
                const response = await API.get(`/horarios/docente/${docente.idDocente}`);
                setHorario(response.data || []);
            }
        } catch (error) {
            mostrarMensaje('Error al cargar horario', 'error');
        } finally {
            setLoading(false);
        }
    };

    const mostrarMensaje = (texto, tipo) => {
        setMessage(texto);
        setMessageType(tipo);
        setTimeout(() => setMessage(''), 3000);
    };

    const getHorarioCelda = (dia, hora) => {
        const clase = horario.find(h => h.diaSemana === dia && h.horaInicio === hora);
        if (clase) {
            return (
                <div style={{
                    padding: '8px',
                    background: '#eff6ff',
                    borderRadius: '4px',
                    border: '1px solid #bfdbfe'
                }}>
                    <strong>{clase.materia}</strong>
                    <br />
                    <small>{clase.clase}</small>
                    <br />
                    <small style={{ color: '#6b7280' }}>{clase.aula || 'Sin aula'}</small>
                </div>
            );
        }
        return <div style={{ height: '60px' }}></div>;
    };

    if (loading) {
        return (
            <DashboardLayout title="Mi Horario">
                <div className="loading">Cargando...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Mi Horario - Docente">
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
                <h3>Horario de Clases</h3>
                <div className="table-responsive">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Hora</th>
                                {diasSemana.map(d => (
                                    <th key={d}>{d}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {horas.map(hora => (
                                <tr key={hora}>
                                    <td><strong>{hora}</strong></td>
                                    {diasSemana.map(dia => (
                                        <td key={`${dia}-${hora}`}>
                                            {getHorarioCelda(dia, hora)}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="card">
                <h3>Resumen de Clases</h3>
                <div className="table-responsive">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Dia</th>
                                <th>Clase</th>
                                <th>Materia</th>
                                <th>Hora</th>
                                <th>Aula</th>
                            </tr>
                        </thead>
                        <tbody>
                            {horario.map((h, index) => (
                                <tr key={index}>
                                    <td>{h.diaSemana}</td>
                                    <td>{h.clase}</td>
                                    <td><strong>{h.materia}</strong></td>
                                    <td>{h.horaInicio} - {h.horaFin}</td>
                                    <td>{h.aula || '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default MiHorarioDocente;