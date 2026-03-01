import React from 'react';

const ContactUs = () => {
  return (
    <section id="contact" className="mx-auto max-w-7xl px-8 py-16">
      <h2 className="mb-12 text-center text-3xl font-bold text-[#0056b3]">Contact Us</h2>
      <div className="mx-auto max-w-xl rounded-lg bg-gray-50 p-8">
        <form>
          <div className="mb-4">
            <input type="text" placeholder="Your Name" className="w-full rounded border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-[#0056b3]" required />
          </div>
          <div className="mb-4">
            <input type="email" placeholder="Student Email" className="w-full rounded border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-[#0056b3]" required />
          </div>
          <div className="mb-4">
            <textarea placeholder="How can we help you?" rows="5" className="w-full rounded border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-[#0056b3]" required></textarea>
          </div>
          <button type="submit" className="w-full rounded bg-[#0056b3] p-3 font-bold text-white transition-colors hover:bg-[#004494]">Send Message</button>
        </form>
        <div className="mt-8 text-center text-gray-600">
          <p>📧 support@coursereg.edu | 📍 ICT Centre, Main Campus</p>
        </div>
      </div>
    </section>
  );
};

export default ContactUs;