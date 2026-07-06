import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { login as apiLogin } from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');

        if (token && userData) {
            try {
                setUser(JSON.parse(userData));
                setIsAuthenticated(true);
            } catch (error) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                setIsAuthenticated(false);
            }
        }
        setLoading(false);
    }, []);

    const login = async (codigo, contrasena) => {
        try {
            const response = await apiLogin(codigo, contrasena);

            if (response && response.token) {
                const userData = {
                    idUsuario: response.idUsuario,
                    nombres: response.nombres,
                    apellidos: response.apellidos,
                    codigo: response.codigo,
                    correo: response.correo || '',
                    rol: response.rol || response.Rol || 'Usuario',
                    token: response.token,
                    expiracion: response.expiracion
                };

                localStorage.setItem('token', response.token);
                localStorage.setItem('user', JSON.stringify(userData));
                setUser(userData);
                setIsAuthenticated(true);

                return { success: true };
            }
            return { success: false, error: 'Credenciales incorrectas' };
        } catch (error) {
            return { success: false, error: error.response?.data?.mensaje || 'Error al iniciar sesión' };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        setIsAuthenticated(false);
    };

    const value = {
        user,
        setUser,
        login,
        logout,
        loading,
        isAuthenticated
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth debe usarse dentro de un AuthProvider');
    }
    return context;
};

export default AuthContext;