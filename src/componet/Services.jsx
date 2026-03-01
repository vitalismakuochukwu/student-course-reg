import React from 'react';

const Services = () => {
  return (
    <section id="services" className="bg-gray-100 px-8 py-16">
      <div className="mx-auto max-w-7xl">
        <h2 className="mb-12 text-center text-3xl font-bold text-[#0056b3]">Our Services</h2>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          <div className="transform rounded-lg border border-gray-200 bg-white p-8 text-center shadow-md transition-transform duration-200 hover:-translate-y-1">
            <span className="mb-4 block text-4xl">📝</span>
            <h3 className="mb-4 text-xl font-semibold text-[#0056b3]">Easy Registration</h3>
            <p>Select your level and session, then pick your courses with one click. No stress, no errors.</p>
          </div>
          <div className="transform rounded-lg border border-gray-200 bg-white p-8 text-center shadow-md transition-transform duration-200 hover:-translate-y-1">
            <span className="mb-4 block text-4xl">⚙️</span>
            <h3 className="mb-4 text-xl font-semibold text-[#0056b3]">Admin Management</h3>
            <p>Direct synchronization with departmental course lists ensures you only see valid courses.</p>
          </div>
          <div className="transform rounded-lg border border-gray-200 bg-white p-8 text-center shadow-md transition-transform duration-200 hover:-translate-y-1">
            <span className="mb-4 block text-4xl">🖨️</span>
            <h3 className="mb-4 text-xl font-semibold text-[#0056b3]">Instant Printing</h3>
            <p>Generate your official registered course slip (PDF) immediately for your records.</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Services;