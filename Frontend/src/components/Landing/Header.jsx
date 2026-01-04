import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Header.css';

const Header = () => {
    const [activeLink, setActiveLink] = useState('');
    const navigate = useNavigate();

    const handleNavClick = (section) => {
        setActiveLink(section);
    };

    const handleGetStarted = () => {
        navigate('/auth');
    };

    return (
        <header>
            <div className="container navbar">
                <a className="logo" href="#home">
                    <img src="/logo.png" alt="Mindsage Logo" />
                    Mindsage
                </a>

                <ul className="nav-links">
                    <li><a 
                        href="#services" 
                        className={activeLink === 'services' ? 'active' : ''}
                        onClick={() => handleNavClick('services')}
                    >Services</a></li>
                    <li><a 
                        href="#how-it-works" 
                        className={activeLink === 'how-it-works' ? 'active' : ''}
                        onClick={() => handleNavClick('how-it-works')}
                    >How it works</a></li>
                    <li><a 
                        href="#resources" 
                        className={activeLink === 'resources' ? 'active' : ''}
                        onClick={() => handleNavClick('resources')}
                    >Resources</a></li>
                    <li><a 
                        href="#why-mindsage" 
                        className={activeLink === 'why-mindsage' ? 'active' : ''}
                        onClick={() => handleNavClick('why-mindsage')}
                    >About us</a></li>
                </ul>

                <div className="nav-actions">
                    <div className="language-selector">
                        <i className="fa fa-globe"></i> EN <i className="fa fa-chevron-down"></i>
                    </div>
                    <button className="get-started" onClick={handleGetStarted}>
                        Get Started
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;