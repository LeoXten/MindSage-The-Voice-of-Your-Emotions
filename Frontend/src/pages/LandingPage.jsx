import React from 'react';
import Header from '../components/Landing/Header';
import Hero from '../components/Landing/Hero';
import ServicesSection from '../components/Landing/ServicesSection';
import HowItWorks from '../components/Landing/HowItWorks';
import ResourcesSection from '../components/Landing/ResourcesSection';
import WhyMindsage from '../components/Landing/WhyMindsage';
import Footer from '../components/Landing/Footer';

const LandingPage = () => {
    return (
        <div className="landing-page">
            <Header />
            <Hero />
            <ServicesSection />
            <HowItWorks />
            <ResourcesSection />
            <WhyMindsage />
            <Footer />
        </div>
    );
};

export default LandingPage;