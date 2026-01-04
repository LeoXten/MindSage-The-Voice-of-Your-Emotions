import React, { useState } from 'react';
import './Footer.css';

const Footer = () => {
    const [email, setEmail] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (email) {
            alert(`Thank you for subscribing with: ${email}\nYou'll receive updates on mental well-being tips.`);
            setEmail('');
        }
    };

    return (
        <footer>
            <div className="container">
                <div className="footer-content">
                    <div className="footer-logo">
                        <a className="logo" href="#home">
                            <img src="/logo.png" alt="Mindsage Logo" />
                            Mindsage
                        </a>
                        <p>A gentle digital space designed to help individuals understand and care for their mental well-being through self-expression.</p>
                        <div className="social-links">
                            <a href="#"><i className="fab fa-facebook-f"></i></a>
                            <a href="#"><i className="fab fa-twitter"></i></a>
                            <a href="#"><i className="fab fa-instagram"></i></a>
                            <a href="#"><i className="fab fa-linkedin-in"></i></a>
                            <a href="#"><i className="fab fa-youtube"></i></a>
                        </div>
                    </div>
                    
                    <div className="footer-links">
                        <h3>Quick Links</h3>
                        <ul>
                            <li><a href="#home">Home</a></li>
                            <li><a href="#services">Services</a></li>
                            <li><a href="#how-it-works">How It Works</a></li>
                            <li><a href="#resources">Resources</a></li>
                            <li><a href="#why-mindsage">About Us</a></li>
                        </ul>
                    </div>
                    
                    <div className="footer-links">
                        <h3>Services</h3>
                        <ul>
                            <li><a href="#services">Journal Therapy</a></li>
                            <li><a href="#services">Voice Journaling</a></li>
                            <li><a href="#services">Video Reflections</a></li>
                            <li><a href="#services">Mood Tracking</a></li>
                            <li><a href="#services">Guided Exercises</a></li>
                        </ul>
                    </div>
                    
                    <div className="newsletter">
                        <h3>Stay Updated</h3>
                        <p>Subscribe to our newsletter for mental well-being tips and updates.</p>
                        <form className="newsletter-form" onSubmit={handleSubmit}>
                            <input 
                                type="email" 
                                placeholder="Your email address" 
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required 
                            />
                            <button type="submit">Subscribe</button>
                        </form>
                        <p><small>We respect your privacy. Unsubscribe at any time.</small></p>
                    </div>
                </div>
                
                <div className="footer-bottom">
                    <p>&copy; 2025 MindSage. All rights reserved.</p>
                    <div className="footer-links-bottom">
                        <a href="#">Privacy Policy</a>
                        <a href="#">Terms of Service</a>
                        <a href="#">Cookie Policy</a>
                        <a href="#home">Contact Us</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;