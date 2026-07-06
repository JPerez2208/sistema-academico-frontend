import React, { useState } from 'react';
import { createAspirante } from '../services/aspirantesService';

const NuevoIngreso = () => {
    const [formData, setFormData] = useState({
        nombres: '',
        apellidos: '',
        dui: '',
        nie: '',
        fechaNacimiento: '',
        genero: '',
        telefono: '',
        correo: '',
        escuelaProcedencia: '',
        nivelAspira: 'Bachillerato General',
        especialidadAspira: ''
    });

    const [foto, setFoto] = useState(null);
    const [pdf, setPdf] = useState(null);
    const [fotoPreview, setFotoPreview] = useState(null);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFoto(file);
            setFotoPreview(URL.createObjectURL(file));
        }
    };

    const handlePdfChange = (e) => {
        const file = e.target.files[0];
        if (file && file.type === 'application/pdf') {
            setPdf(file);
        } else {
            alert('Solo se permiten archivos PDF');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        setSuccess(false);

        try {
            // Validar campos requeridos
            if (!formData.nombres.trim()) {
                setError('Los nombres son requeridos');
                setLoading(false);
                return;
            }
            if (!formData.apellidos.trim()) {
                setError('Los apellidos son requeridos');
                setLoading(false);
                return;
            }
            if (!formData.nie.trim()) {
                setError('El NIE es requerido');
                setLoading(false);
                return;
            }
            if (!formData.correo.trim()) {
                setError('El correo es requerido');
                setLoading(false);
                return;
            }

            const data = new FormData();
            data.append('nombres', formData.nombres);
            data.append('apellidos', formData.apellidos);
            data.append('dui', formData.dui || '');
            data.append('nie', formData.nie);
            data.append('fechaNacimiento', formData.fechaNacimiento);
            data.append('genero', formData.genero);
            data.append('telefono', formData.telefono);
            data.append('correo', formData.correo);
            data.append('escuelaProcedencia', formData.escuelaProcedencia);
            data.append('nivelAspira', formData.nivelAspira);
            data.append('especialidadAspira', formData.especialidadAspira || '');

            if (foto) data.append('foto', foto);
            if (pdf) data.append('pdf', pdf);

            await createAspirante(data);
            setSuccess(true);
            setFormData({
                nombres: '', apellidos: '', dui: '', nie: '', fechaNacimiento: '',
                genero: '', telefono: '', correo: '', escuelaProcedencia: '',
                nivelAspira: 'Bachillerato General', especialidadAspira: ''
            });
            setFoto(null);
            setPdf(null);
            setFotoPreview(null);
            window.scrollTo(0, 0);
        } catch (err) {
            console.error('Error:', err);
            setError(err.response?.data?.mensaje || err.mensaje || 'Error al enviar la preinscripción');
        }
        setLoading(false);
    };

    return (
        <div className="page-container">
            <h1>Nuevo Ingreso</h1>
            <p className="subtitle">Preinscripción en Línea para aspirantes</p>

            <div className="info-box">
                <h3>Requisitos de Admisión</h3>
                <ul>
                    <li>Certificado de 9° grado (subir en PDF)</li>
                    <li>Partida de Nacimiento (reciente)</li>
                    <li>DUI o Carnet de Menoridad</li>
                    <li>NIE</li>
                    <li>Fotografía tamaño carnet</li>
                </ul>
            </div>

            <div className="form-container">
                {success && <div className="success-message">Preinscripción registrada exitosamente. En breve nos comunicaremos contigo.</div>}
                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-grid">
                        <div className="form-field">
                            <label>Nombres *</label>
                            <input type="text" name="nombres" value={formData.nombres} onChange={handleChange} required />
                        </div>
                        <div className="form-field">
                            <label>Apellidos *</label>
                            <input type="text" name="apellidos" value={formData.apellidos} onChange={handleChange} required />
                        </div>
                        <div className="form-field">
                            <label>DUI</label>
                            <input type="text" name="dui" value={formData.dui} onChange={handleChange} placeholder="12345678-9" />
                        </div>
                        <div className="form-field">
                            <label>NIE *</label>
                            <input type="text" name="nie" value={formData.nie} onChange={handleChange} required />
                        </div>
                        <div className="form-field">
                            <label>Fecha Nacimiento</label>
                            <input type="date" name="fechaNacimiento" value={formData.fechaNacimiento} onChange={handleChange} />
                        </div>
                        <div className="form-field">
                            <label>Género</label>
                            <select name="genero" value={formData.genero} onChange={handleChange}>
                                <option value="">Seleccionar</option>
                                <option value="Masculino">Masculino</option>
                                <option value="Femenino">Femenino</option>
                            </select>
                        </div>
                        <div className="form-field">
                            <label>Teléfono</label>
                            <input type="tel" name="telefono" value={formData.telefono} onChange={handleChange} />
                        </div>
                        <div className="form-field">
                            <label>Correo Electrónico *</label>
                            <input type="email" name="correo" value={formData.correo} onChange={handleChange} required />
                        </div>
                        <div className="form-field full-width">
                            <label>Escuela de Procedencia</label>
                            <input type="text" name="escuelaProcedencia" value={formData.escuelaProcedencia} onChange={handleChange} />
                        </div>
                        <div className="form-field">
                            <label>Nivel que Aspira *</label>
                            <select name="nivelAspira" value={formData.nivelAspira} onChange={handleChange}>
                                <option value="Bachillerato General">Bachillerato General</option>
                                <option value="Bachillerato Tecnico">Bachillerato Técnico</option>
                            </select>
                        </div>

                        {formData.nivelAspira === 'Bachillerato Tecnico' && (
                            <div className="form-field">
                                <label>Especialidad *</label>
                                <select name="especialidadAspira" value={formData.especialidadAspira} onChange={handleChange} required>
                                    <option value="">Seleccionar Especialidad</option>
                                    <option value="1">Administrativo Contable</option>
                                    <option value="2">Desarrollo de Software</option>
                                    <option value="3">Salud y Bienestar</option>
                                    <option value="4">Electrónica</option>
                                </select>
                            </div>
                        )}

                        <div className="form-field">
                            <label>Foto (tamaño carnet)</label>
                            <input type="file" accept="image/*" onChange={handleFotoChange} />
                            {fotoPreview && <img src={fotoPreview} alt="Vista previa" style={{ width: '100px', marginTop: '0.5rem' }} />}
                        </div>

                        <div className="form-field">
                            <label>Documentos en PDF (Certificado, etc.)</label>
                            <input type="file" accept=".pdf" onChange={handlePdfChange} />
                            {pdf && <p style={{ fontSize: '0.8rem', color: '#16a34a' }}>Archivo seleccionado: {pdf.name}</p>}
                        </div>
                    </div>

                    <button type="submit" disabled={loading} className="submit-btn">
                        {loading ? 'Enviando...' : 'Enviar Preinscripción'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default NuevoIngreso;