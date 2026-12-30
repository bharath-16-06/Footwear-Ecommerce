import { useState } from 'react';
import api from '../api';

function Contact({ user }) {
    const [name, setName] = useState(user?.name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [message, setMessage] = useState('');

    async function handleSubmit(e) {
        e.preventDefault();

        if (!name.trim() || !message.trim()) {
            alert("Please enter valid details!");
            return;
        }

        try {
            const newContact = {
                name: name.trim(),
                email: email.trim(),
                message: message.trim()
            };

            await api.post('/contacts', newContact);

            alert("Your message has been saved successfully!");

            setName(user?.name || '');
            setEmail(user?.email || '');
            setMessage('');

        } catch (error) {
            alert("Unable to save message. Check your server.");
        }
    }

    return (
        <div className="auth-page">

            <form
                className="auth-card contact-card"
                onSubmit={handleSubmit}
            >
                <h2>Contact Us</h2>

                <p>Have any questions? Get in touch with us.</p>

                <label>Full Name</label>

                <input
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                />

                <label>Email</label>

                <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                />

                <label>Message</label>

                <textarea
                    placeholder="Enter your message"
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    required
                />

                <button type="submit" className="btn">
                    Submit Message
                </button>

            </form>

        </div>
    );
}

export default Contact;