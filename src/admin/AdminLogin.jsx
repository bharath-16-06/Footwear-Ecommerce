import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function AdminLogin() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const navigate = useNavigate();

    function handleLogin(e) {
        e.preventDefault();

        if (
            email === 'admin@solestyle.com' &&
            password === 'admin123'
        ) {
            localStorage.setItem('isAdmin', 'true');

            alert("Admin login successful!");

            navigate('/admin');
        } else {
            alert("Invalid admin credentials!");
        }
    }

    return (
        <div className="auth-page">
            <form className="auth-card" onSubmit={handleLogin}>

                <h2>Admin Login</h2>

                <label>Email</label>
                <input
                    type="email"
                    placeholder="Enter admin email"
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

                <button className="btn" type="submit">
                    Admin Login
                </button>

            </form>
        </div>
    );
}

export default AdminLogin;