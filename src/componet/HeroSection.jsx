import React from 'react';
import { Link } from 'react-router-dom';
import HeroBg from '../assets/image.png';

const HeroSection = () => {
  return (
    <header
      id="home"
      className="relative bg-cover bg-center px-8 py-20 text-center text-white"
      style={{ backgroundImage: `url(${HeroBg})` }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-[#0056b3] to-[#004494] opacity-80" />
      <div className="relative">
        <h1 className="mb-4 text-5xl font-bold">Fast & Seamless Course Registration for 2025/2026</h1>
        <p className="mx-auto mb-10 max-w-2xl text-xl opacity-90">
          Register your courses, manage your academic profile, and print your course forms in one place.
        </p>
        <Link to="/register" className="rounded-md bg-[#ffcc00] px-9 py-4 text-lg font-bold text-black no-underline transition hover:bg-yellow-400">
          Get Started Now
        </Link>
      </div>
    </header>
  );
};

export default HeroSection;