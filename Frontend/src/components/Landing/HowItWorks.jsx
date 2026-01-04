import React, { useEffect } from 'react';
import './HowItWorks.css';

const HowItWorks = () => {
    useEffect(() => {
        // Simple flip animation
        const flipCards = document.querySelectorAll('.step-flip-card');
        
        flipCards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                card.querySelector('.step-card-inner').style.transform = 'rotateX(180deg)';
            });
            
            card.addEventListener('mouseleave', () => {
                card.querySelector('.step-card-inner').style.transform = 'rotateX(0deg)';
            });
        });

        return () => {
            flipCards.forEach(card => {
                card.removeEventListener('mouseenter', () => {});
                card.removeEventListener('mouseleave', () => {});
            });
        };
    }, []);

    const steps = [
        {
            number: "1",
            title: "Express Yourself Freely",
            description: "Choose your preferred method — write, speak, or record video. Share as much or as little as you feel comfortable with. There are no forms to fill, no labels to choose.",
            image: "/How_it_works_images/image1.png",
            overlayTitle: "Express Yourself Freely",
            overlayText: "Choose your preferred method of expression"
        },
        {
            number: "2",
            title: "Quiet Observation",
            description: "MindSage listens and observes emotional cues in your expression — whether in text sentiment, vocal tone, or facial expressions — without judgment or interruption.",
            image: "/How_it_works_images/image2.png",
            overlayTitle: "Quiet Observation",
            overlayText: "We listen without judgment"
        },
        {
            number: "3",
            title: "Gentle Reflection",
            description: "Receive calm, respectful reflections about your emotional patterns. These insights help you see your emotional landscape more clearly over time.",
            image: "/How_it_works_images/image3.png",
            overlayTitle: "Gentle Reflection",
            overlayText: "Receive calm insights about your emotional patterns"
        },
        {
            number: "4",
            title: "Personalized Support",
            description: "Based on your emotional state, MindSage offers gentle suggestions — from breathing exercises to journal prompts — to help improve or maintain emotional balance.",
            image: "/How_it_works_images/image4.png",
            overlayTitle: "Personalized Support",
            overlayText: "Tailored suggestions for emotional balance"
        },
        {
            number: "5",
            title: "Ongoing Companion",
            description: "Return whenever you need. MindSage remembers your journey and adapts to your evolving needs, acting as a consistent companion in your mental well-being practice.",
            image: "/How_it_works_images/image5.jpg",
            overlayTitle: "Ongoing Companion",
            overlayText: "A consistent companion in your journey"
        }
    ];

    return (
        <section id="how-it-works" className="how-it-works-section">
            <div className="container">
                <div className="section-title">
                    <h2>How MindSage Works</h2>
                    <p>A gentle journey of self-discovery and emotional understanding</p>
                </div>
                
                <div className="steps-container">
                    {steps.map((step, index) => (
                        <div className="step" key={index}>
                            <div className="step-number">{step.number}</div>
                            <div className="step-flip-card">
                                <div className="step-card-inner">
                                    {/* Front Side - Text Content */}
                                    <div className="step-card-front">
                                        <div className="step-content">
                                            <h3>{step.title}</h3>
                                            <p>{step.description}</p>
                                        </div>
                                    </div>
                                    
                                    {/* Back Side - Image */}
                                    <div className="step-card-back">
                                        <div className="step-image">
                                            <img 
                                                src={step.image} 
                                                alt={step.title}
                                                onError={(e) => {
                                                    e.target.onerror = null;
                                                    e.target.src = "https://images.unsplash.com/photo-1542744095-fcf48d80b0fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80";
                                                }}
                                            />
                                            <div className="image-overlay">
                                                <h4>{step.overlayTitle}</h4>
                                                <p>{step.overlayText}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default HowItWorks;