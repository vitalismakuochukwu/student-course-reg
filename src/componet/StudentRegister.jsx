import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const StudentRegister = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    regNo: '',
    department: '',
    email: '',
    password: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
    const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch('https://backend-course-reg.onrender.com/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Non-JSON response from server:", text);
        throw new Error("Server returned non-JSON response. Check console for details.");
      }
      
      const data = await response.json();
      
      if (response.ok) {
        alert('Registration Successful');
        navigate('/login');
      } else {
        alert(data.message || 'Registration Failed');
      }
    } catch (error) {
      console.error('Error:', error);
      if (error.message === 'Failed to fetch') {
        alert('Unable to connect to the server. If you are using the free tier, the server might be sleeping. Please wait a minute and try again.');
      } else {
        alert(error.message);
      }
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
        <h2 className="mb-6 text-center text-2xl font-bold text-gray-800">Student Register</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="mb-2 block font-bold text-gray-700">Full Name</label>
            <input type="text" name="fullName" onChange={handleChange} className="w-full rounded-md border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" required />
          </div>
          <div className="mb-4">
            <label className="mb-2 block font-bold text-gray-700">Registration Number</label>
            <input type="text" name="regNo" onChange={handleChange} className="w-full rounded-md border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" required />
          </div>
          <div className="mb-4">
            <label className="mb-2 block font-bold text-gray-700">Department</label>
            <input type="text" name="department" onChange={handleChange} className="w-full rounded-md border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" required />
          </div>
          <div className="mb-4">
            <label className="mb-2 block font-bold text-gray-700">Email</label>
            <input type="email" name="email" onChange={handleChange} className="w-full rounded-md border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" required />
          </div>
          <div className="mb-6">
            <label className="mb-2 block font-bold text-gray-700">Password</label>
            <input type="password" name="password" onChange={handleChange} className="w-full rounded-md border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" required />
          </div>
          <button type="submit" className="w-full rounded-md bg-blue-600 py-2 text-white transition duration-200 hover:bg-blue-700">Register</button>
        </form>
        <p className="mt-4 text-center text-gray-600">
          Already have an account? <Link to="/login" className="text-blue-600 hover:underline">Login</Link>
        </p>
        <div className="mt-2 text-center">
          <Link to="/" className="text-sm text-gray-500 hover:text-gray-900 hover:underline">Back to Landing Page</Link>
        </div>
      </div>
    </div>
  );
};

export default StudentRegister;