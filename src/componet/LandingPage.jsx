import React from 'react';
import NewsTicker from './NewsTicker';
import Navbar from './Navbar';
import HeroSection from './HeroSection';
import AboutUs from './AboutUs';
import Services from './Services';
import ContactUs from './ContactUs';
import Footer from './Footer';

const LandingPage = () => {
  return (
    <div className="font-sans leading-relaxed text-gray-800">
      <NewsTicker />
      <Navbar />
      <HeroSection />
      <AboutUs />
      <Services />
      <ContactUs />
      <Footer />
    </div>
  );
};

export default LandingPage;