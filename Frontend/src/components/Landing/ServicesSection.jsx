import React, { useEffect } from 'react';
import './ServicesSection.css';

const ServicesSection = () => {
    useEffect(() => {
        const createSeamlessScroll = () => {
            const track = document.getElementById('servicesTrack');
            if (!track) return;
            
            // Clone all cards and append them for seamless looping
            const cards = track.querySelectorAll('.service-card');
            cards.forEach(card => {
                const clone = card.cloneNode(true);
                track.appendChild(clone);
            });
            
            // Add hover pause/resume functionality
            const serviceCards = document.querySelectorAll('.service-card');
            const scrollContainer = document.querySelector('.services-scroll-container');
            
            serviceCards.forEach(card => {
                card.addEventListener('mouseenter', () => {
                    const track = document.querySelector('.services-track');
                    track.style.animationPlayState = 'paused';
                });
                
                card.addEventListener('mouseleave', () => {
                    const track = document.querySelector('.services-track');
                    track.style.animationPlayState = 'running';
                });
            });
            
            // Also pause when hovering over the scroll container itself
            if (scrollContainer) {
                scrollContainer.addEventListener('mouseenter', () => {
                    const track = document.querySelector('.services-track');
                    track.style.animationPlayState = 'paused';
                });
                
                scrollContainer.addEventListener('mouseleave', () => {
                    const track = document.querySelector('.services-track');
                    track.style.animationPlayState = 'running';
                });
            }
        };

        createSeamlessScroll();
    }, []);

    const services = [
        {
            title: "Journal Therapy",
            description: "Express your thoughts through guided writing exercises designed to promote self-reflection and emotional clarity.",
            icon: "fas fa-pen-fancy",
            image: "/service_card_images/Journal_Therapy_Card.jpg",
            color: 1
        },
        {
            title: "Voice Journaling",
            description: "Speak your mind freely. Our voice analysis helps identify emotional patterns while maintaining complete privacy.",
            icon: "fas fa-microphone-alt",
            image: "/service_card_images/Voice_Journaling_Card.jpg",
            color: 2
        },
        {
            title: "Video Reflections",
            description: "For those who express best visually. Record video journals with optional emotion-aware feedback.",
            icon: "fas fa-video",
            image: "/service_card_images/Video_Reflections_Card.png",
            color: 3
        },
        {
            title: "Mood Tracking",
            description: "Visualize your emotional journey over time with intuitive graphs and insights about your well-being patterns.",
            icon: "fas fa-chart-line",
            image: "/service_card_images/Mood_Tracking_Card.png",
            color: 4
        },
        {
            title: "Guided Exercises",
            description: "Access a library of mindfulness, breathing, and grounding exercises tailored to your current emotional state.",
            icon: "fas fa-hands",
            image: "/service_card_images/Guided_Exercises_Card.png",
            color: 5
        },
        {
            title: "Community Support",
            description: "Optional anonymous sharing in moderated, supportive community spaces with others on similar journeys.",
            icon: "fas fa-user-friends",
            image: "/service_card_images/Community_Support_Card.jpg",
            color: 6
        }
    ];

    return (
        <section id="services" className="services-section">
            <div className="container">
                <div className="section-title">
                    <h2>Our Services</h2>
                    <p>Comprehensive mental well-being support tailored to your unique needs and comfort level.</p>
                </div>
                
                <div className="services-scroll-container">
                    <div className="services-track" id="servicesTrack">
                        {services.map((service, index) => (
                            <div className="service-card" key={index}>
                                <div className="service-image-container">
                                    <img src={service.image} alt={service.title} />
                                </div>
                                <div className="service-content">
                                    <div className={`service-icon color-${service.color}`}>
                                        <i className={service.icon}></i>
                                    </div>
                                    <h3>{service.title}</h3>
                                    <p>{service.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ServicesSection;