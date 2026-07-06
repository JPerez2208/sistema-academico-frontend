import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Navbar from '../Layout/Navbar';
import Footer from '../Layout/Footer';

const Login = () => {
    const [codigo, setCodigo] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const result = await login(codigo, contrasena);
            console.log('Resultado del login:', result);

            if (result.success) {
                const user = JSON.parse(localStorage.getItem('user'));
                console.log('Usuario logueado:', user);
                console.log('Rol:', user?.rol);

                // Redirigir al dashboard
                navigate('/dashboard');
            } else {
                setError(result.error || 'Credenciales incorrectas');
            }
        } catch (error) {
            console.error('Error en login:', error);
            setError('Error al iniciar sesión');
        }
        setLoading(false);
    };

    return (
        <>
            <Navbar />
            <div className="login-page">
                <div className="login-container">
                    <div className="login-card">
                        <div className="login-header">
                            <h1>Instituto Nacional de Apopa</h1>
                            <p>Sistema Academico</p>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Correo Electronico o Codigo</label>
                                <input
                                    type="text"
                                    value={codigo}
                                    onChange={(e) => setCodigo(e.target.value)}
                                    placeholder="Ej: correo@ejemplo.com o DOC001"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Contraseña</label>
                                <input
                                    type="password"
                                    value={contrasena}
                                    onChange={(e) => setContrasena(e.target.value)}
                                    required
                                />
                            </div>

                            {error && <div className="error-message">{error}</div>}

                            <button type="submit" disabled={loading} className="login-btn">
                                {loading ? 'Iniciando...' : 'Iniciar Sesion'}
                            </button>
                        </form>

                        <div className="login-footer">
                            <p><a href="/recuperar">¿Olvidaste tu contraseña?</a></p>
                            <p>¿Eres aspirante? <a href="/nuevo-ingreso">Preinscríbete aquí</a></p>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </>
    );
};

export default Login;