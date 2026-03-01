import React from 'react';

const AboutUs = () => {
  return (
    <section id="about" className="mx-auto max-w-7xl px-8 py-16">
      <h2 className="mb-12 text-center text-3xl font-bold text-[#0056b3]">About Us</h2>
      <div className="mx-auto max-w-3xl text-center text-lg">
        <p className="mb-6">
          <strong>Our Mission:</strong> This portal was designed to eliminate long queues and manual paperwork. 
          We believe students should spend more time studying and less time filling out forms.
        </p>
        <p>
          Built specifically for the <strong>Harmattan and Rain semesters</strong>, our system ensures that your 
          academic records are organized, secure, and easily accessible whenever you need them.
        </p>
      </div>
    </section>
  );
};

export default AboutUs;