// Simple version without GSAP scroll effect
import React from 'react';
import './WhyMindsage.css';

const WhyMindsage = () => {
    const features = [
        {
            title: "Compassionate Companion",
            description: "MindSage acts as a gentle companion that listens without judgment, helping you understand your emotions through self-reflection rather than diagnosis.",
            icon: "fas fa-heart",
            color: "blue"
        },
        {
            title: "Emotional Safety First",
            description: "Your emotional safety is our priority. We've designed a space where you can express yourself freely, without pressure or predefined categories.",
            icon: "fas fa-user-shield",
            color: "yellow"
        },
        {
            title: "Multiple Expression Ways",
            description: "Share thoughts through writing, voice journaling, or video — choose what feels most comfortable. MindSage adapts to your preferred communication style.",
            icon: "fas fa-comments",
            color: "green"
        },
        {
            title: "Pattern Recognition",
            description: "Our system quietly observes emotional patterns in your text, voice tone, and expressions, offering gentle insights to help you better understand yourself.",
            icon: "fas fa-brain",
            color: "blue"
        },
        {
            title: "Supportive Guidance",
            description: "When you're struggling, we offer soft suggestions for emotional balance. When you're doing well, we encourage habits to maintain that positive state.",
            icon: "fas fa-hands-helping",
            color: "yellow"
        },
        {
            title: "Accessible & Approachable",
            description: "We break down barriers to mental well-being support with thoughtful design that feels calm, human, and accessible to everyone.",
            icon: "fas fa-universal-access",
            color: "green"
        },
        {
            title: "Growth-Oriented Support",
            description: "Focus on personal growth and self-awareness rather than fixing problems. We celebrate small steps and progress in your emotional journey.",
            icon: "fas fa-seedling",
            color: "purple"
        },
        {
            title: "Journey Tracking",
            description: "Visualize your emotional growth over time with gentle progress tracking that highlights patterns and positive changes in your well-being.",
            icon: "fas fa-history",
            color: "orange"
        },
        {
            title: "Balanced Perspective",
            description: "We help you maintain emotional balance by recognizing both challenges and strengths, fostering a more holistic view of your mental well-being.",
            icon: "fas fa-balance-scale",
            color: "pink"
        }
    ];

    return (
        <section id="why-mindsage" className="why-mindsage-section">
            <div className="container">
                <div className="section-title">
                    <h2>Why Mindsage?</h2>
                    <p>We're reimagining mental well-being support with a compassionate, non-judgmental approach that adapts to your unique needs and comfort level.</p>
                </div>
                
                <div className="features-grid">
                    {features.map((feature, index) => (
                        <div className="feature-card" key={index}>
                            <div className={`feature-icon ${feature.color}`}>
                                <i className={feature.icon}></i>
                            </div>
                            <h3>{feature.title}</h3>
                            <p>{feature.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default WhyMindsage;