import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { hashPassword } from '../auth';
import api from '../api';

function Register() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const navigate = useNavigate();

    async function handleRegister(e) {
        e.preventDefault();

        try {
            const response = await api.get('/users', {
                params: {
                    email: email.trim().toLowerCase()
                }
            });

            if (response.data.length > 0) {
                alert("Email already registered!");
                return;
            }

            const user = {
                name: name.trim(),
                email: email.trim().toLowerCase(),
                password: await hashPassword(password)
            };

            await api.post('/users', user);

            alert("Registration successful!");

            navigate('/login');

        } catch (error) {
            alert("Registration failed. Check your server.");
        }
    }

    return (
        <div className="auth-page">
            <form className="auth-card" onSubmit={handleRegister}>

                <h2>Create Account</h2>

                <label>Full Name</label>
                <input
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    pattern="[A-Za-z. ]*[A-Za-z][A-Za-z. ]*"
                    required
                />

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
                    minLength={6}
                    required
                />

                <button type="submit" className="btn">
                    Register
                </button>

                <p>
                    Already have an account?
                    <Link to="/login"> Login</Link>
                </p>

            </form>
        </div>
    );
}

export default Register;