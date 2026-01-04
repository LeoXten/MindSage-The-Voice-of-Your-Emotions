import React from 'react';
import './ResourcesSection.css';

const ResourcesSection = () => {
    const resources = [
        {
            title: "Mindfulness Basics",
            description: "Learn simple mindfulness techniques to reduce stress and increase present-moment awareness in daily life.",
            image: "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80",
            linkText: "Read Guide"
        },
        {
            title: "Journaling for Emotional Health",
            description: "Discover effective journaling prompts and techniques to process emotions and gain self-awareness.",
            image: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80",
            linkText: "Explore Tips"
        },
        {
            title: "Breathing Exercises Library",
            description: "Access guided breathing techniques for anxiety relief, focus improvement, and relaxation.",
            image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80",
            linkText: "Try Exercises"
        }
    ];

    return (
        <section id="resources" className="resources-section">
            <div className="container">
                <div className="section-title">
                    <h2>Resources</h2>
                    <p>Tools, articles, and guides to support your mental well-being journey.</p>
                </div>
                
                <div className="resources-grid">
                    {resources.map((resource, index) => (
                        <div className="resource-card" key={index}>
                            <div className="resource-img">
                                <img src={resource.image} alt={resource.title} />
                            </div>
                            <div className="resource-content">
                                <h3>{resource.title}</h3>
                                <p>{resource.description}</p>
                                <a href="#" className="resource-link">
                                    {resource.linkText} <i className="fas fa-arrow-right"></i>
                                </a>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default ResourcesSection;