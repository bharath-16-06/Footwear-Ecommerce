import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { hashPassword } from '../auth';
import api from '../api';

function Login({ onLogin }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const navigate = useNavigate();

    async function handleLogin(e) {
        e.preventDefault();

        try {
            const response = await api.get('/users', {
                params: {
                    email: email.trim().toLowerCase()
                }
            });

            const hashedPassword = await hashPassword(password);

            const user = response.data.find(
                user => user.password === hashedPassword
            );

            if (user) {
                onLogin({
                    id: user.id,
                    name: user.name,
                    email: user.email
                });

                alert("Login successful!");

                navigate('/');

            } else {
                alert("Invalid email or password!");
            }

        } catch (error) {
            alert("Login failed. Check your server.");
        }
    }

    return (
        <div className="auth-page">
            <form className="auth-card" onSubmit={handleLogin}>

                <h2>Welcome Back</h2>

                <label>Email</label>
                <input
                    type="email"
                    placeholder="Enter email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                />

                <label>Password</label>
                <input
                    type="password"
                    placeholder="Enter password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                />

                <button type="submit" className="btn">
                    Login
                </button>

                <p>
                    Don't have an account?
                    <Link to="/register"> Register</Link>
                </p>

            </form>
        </div>
    );
}

export default Login;