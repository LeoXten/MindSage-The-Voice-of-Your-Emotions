import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Hero.css';

const Hero = () => {
    const [currentImage, setCurrentImage] = useState(0);
    const navigate = useNavigate();
    
    const images = [
        '/hero_images/image3.jpg',
        '/hero_images/image4.jpg',
        '/hero_images/image5.jpg',
        '/hero_images/image6.jpg',
        '/hero_images/image7.jpg',
        '/hero_images/image8.jpg'
    ];

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentImage((prev) => (prev + 1) % images.length);
        }, 4000);

        return () => clearInterval(interval);
    }, [images.length]);

    const handleGetStarted = () => {
        navigate('/auth');
    };

    return (
        <section id="home" className="landing-hero">
            <div id="hero-bg"></div>
            
            <div className="container" id="hero-inner">
                <div id="hero-content">
                    <h1>It's okay!<br />to be not okay.</h1>
                    <p>Share your thoughts in your own way — quietly, freely, and without judgment.</p>
                    <button id="cta-button" onClick={handleGetStarted}>
                        Get Started
                    </button>
                </div>

                <div id="hero-image">
                    <div id="hero-image-container">
                        {images.map((img, index) => (
                            <img
                                key={index}
                                src={img}
                                alt={`Hero ${index + 1}`}
                                className={index === currentImage ? 'active' : ''}
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = "https://images.unsplash.com/photo-1542744095-fcf48d80b0fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80";
                                }}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;