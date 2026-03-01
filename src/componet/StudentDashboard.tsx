import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

interface Course {
  code: string;
  title: string;
  unit: number;
  status: 'Compulsory' | 'Elective';
  prerequisites?: string;
}

export const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('registration');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [viewState, setViewState] = useState<'selection' | 'courses' | 'history-details'>('selection');
  
  // Selection Filter State
  const [session, setSession] = useState('2025/2026');
  const [level, setLevel] = useState('100L');
  const [semester, setSemester] = useState('Harmattan');
  const [department, setDepartment] = useState('');
  
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseCodes, setSelectedCourseCodes] = useState<string[]>([]);
  const [isRegistered, setIsRegistered] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [selectedRegistration, setSelectedRegistration] = useState<any>(null);
  const [registrationHistory, setRegistrationHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      setUser(JSON.parse(userStr));
    } else {
      navigate('/login');
    }
  }, [navigate]);

  useEffect(() => {
    if (user?.email) {
      fetchHistory();
    }
  }, [user]);

  useEffect(() => {
    if (user?.department) {
      setDepartment(user.department.trim());
    }
  }, [user]);

  // Check if already registered for the selected criteria whenever history or selection changes
  useEffect(() => {
    const alreadyDone = registrationHistory.some(
      (reg) => reg.session === session && reg.level === level && reg.semester === semester
    );
    setIsRegistered(alreadyDone);
    if (alreadyDone) setCourses([]); // Clear course list if already registered to avoid confusion, or keep it to show what was registered
  }, [registrationHistory, session, level, semester]);

  const fetchHistory = async () => {
    try {
      const response = await fetch(`https://backend-course-reg.onrender.com/api/registrations?email=${user.email}`, {
        headers: {
          'Authorization': `Bearer ${user?.token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setRegistrationHistory(data);
      }
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  };

  // Generate Academic Sessions (Past 10 years to Future 10 years)
  const generateSessions = () => {
    const currentYear = new Date().getFullYear();
    const sessions = [];
    for (let i = -10; i <= 10; i++) {
      const startYear = currentYear + i;
      sessions.push(`${startYear}/${startYear + 1}`);
    }
    return sessions;
  };

  const academicSessions = generateSessions();

  const handleShowCourses = async () => {
    if (isRegistered) {
      alert("You have already registered for this session and semester. Please check your registration history.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`https://backend-course-reg.onrender.com/api/courses?session=${session}&semester=${semester}&level=${level}&department=${department}`);
      if (response.ok) {
        const data = await response.json();
        if (data.length === 0) {
          alert("No courses found for this selection. Please check your Session, Level, Semester, and Department.");
          setCourses([]);
        } else {
          setCourses(data);
          setSelectedCourseCodes(data.map((c: Course) => c.code)); // Select all by default
          setViewState('courses');
        }
      } else {
        alert('Failed to fetch courses');
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
      alert('Error connecting to server');
    } finally {
      setLoading(false);
    }
  };

  const handleDropCourse = async (registrationId: string, courseCode: string) => {
    if (!window.confirm(`Are you sure you want to drop course ${courseCode}? This cannot be undone.`)) {
      return;
    }

    try {
      const response = await fetch('https://backend-course-reg.onrender.com/api/drop-course', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.token}`,
        },
        body: JSON.stringify({ registrationId, courseCode }),
      });

      const data = await response.json();
      if (response.ok) {
        alert('Course dropped successfully!');
        fetchHistory(); // Refresh full history list
        setSelectedRegistration(data.registration); // Update the currently viewed registration
      } else {
        alert(data.message || 'Failed to drop course.');
      }
    } catch (error) {
      console.error('Error dropping course:', error);
    }
  };

  const handleRegister = async () => {
    if (selectedCourseCodes.length === 0) {
      alert("Please select at least one course to register.");
      return;
    }
    if (!window.confirm("Are you sure you want to register? You cannot edit this later.")) return;

    const coursesToRegister = courses.filter(c => selectedCourseCodes.includes(c.code));

    try {
      const response = await fetch('https://backend-course-reg.onrender.com/api/register-courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.token}`,
        },
        body: JSON.stringify({
          email: user?.email,
          session,
          level,
          semester,
          courses: coursesToRegister
        }),
      });
      if (response.ok) {
        const data = await response.json();
        setIsRegistered(true);
        alert('Courses registered successfully!');
        fetchHistory(); // Refresh history
        setSelectedRegistration(data.registration);
        setViewState('history-details');
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to register courses');
      }
    } catch (error) {
      console.error('Error registering courses:', error);
    }
  };

  const generatePDF = (reg: any) => {
    if (!reg || !user) return;

    const doc = new jsPDF();

    // Header
    doc.setFontSize(20);
    doc.setTextColor(40, 40, 40);
    doc.text("COURSE REGISTRATION SLIP", 105, 20, { align: "center" });
    
    doc.setFontSize(10);
    doc.text("Generated from Student Portal", 105, 26, { align: "center" });

    // Student Details
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    
    doc.text(`Name: ${user.fullName}`, 14, 40);
    doc.text(`Reg No: ${user.regNo}`, 14, 48);
    doc.text(`Department: ${user.department}`, 14, 56);

    doc.text(`Session: ${reg.session}`, 120, 40);
    doc.text(`Level: ${reg.level}`, 120, 48);
    doc.text(`Semester: ${reg.semester}`, 120, 56);

    // Table
    const tableColumn = ["Course Code", "Course Title", "Unit", "Status"];
    const tableRows = reg.courses.map((course: Course) => [
      course.code,
      course.title,
      course.unit,
      course.status
    ]);

    (doc as any).autoTable({
      startY: 65,
      head: [tableColumn],
      body: tableRows,
      theme: 'grid',
      headStyles: { fillColor: [79, 56, 202] }, // Indigo color
      styles: { fontSize: 10 },
    });

    // Footer / Total
    const totalUnits = reg.courses.reduce((acc: number, curr: Course) => acc + curr.unit, 0);
    const finalY = (doc as any).lastAutoTable.finalY + 10;

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text(`Total Units: ${totalUnits}`, 14, finalY);

    // Signature lines
    doc.setLineWidth(0.5);
    doc.line(14, finalY + 25, 70, finalY + 25);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Student Signature", 14, finalY + 30);

    doc.line(120, finalY + 25, 180, finalY + 25);
    doc.text("Course Adviser Signature", 120, finalY + 30);

    doc.save(`CourseReg_${user.regNo}_${reg.session}.pdf`);
  }; 

  const handleDownloadPDF = () => {
    generatePDF(selectedRegistration);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  const filteredHistory = registrationHistory.filter((reg) => 
    reg.session.toLowerCase().includes(searchQuery.toLowerCase()) ||
    reg.level.toLowerCase().includes(searchQuery.toLowerCase()) ||
    reg.semester.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (reg.status || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-gray-100 font-sans text-slate-800 overflow-hidden">
      
      {/* Mobile Header with Hamburger */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-indigo-900 text-white flex items-center justify-between px-4 z-50 shadow-md">
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center text-sm font-bold">
              {user?.fullName?.charAt(0) || 'S'}
            </div>
            <span className="font-bold text-lg">Portal</span>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 focus:outline-none"
        >
          {/* Hamburger Icon */}
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {isMobileMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Sidebar Overlay for Mobile */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-indigo-900 text-white flex flex-col shadow-xl transition-transform duration-300 ease-in-out
        md:relative md:translate-x-0
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 bg-indigo-950 mt-16 md:mt-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center text-lg font-bold shadow-inner">
              {user?.fullName?.charAt(0) || 'S'}
            </div>
            <div>
              <h2 className="text-md font-bold tracking-wide">Student Portal</h2>
              <p className="text-xs text-indigo-300">v1.0.0</p>
            </div>
          </div>
        </div>
        
        <div className="p-6">
           {user && (
            <div className="text-sm text-indigo-100 bg-indigo-800/50 p-4 rounded-xl border border-indigo-700/50 shadow-sm">
              <p className="font-semibold text-white">{user.fullName}</p>
              <p className="text-xs mt-1 opacity-80">{user.regNo}</p>
              <p className="text-xs opacity-80">{user.department}</p>
            </div>
          )}
        </div>
        
        <nav className="flex-1 px-4 space-y-3">
          <button
            onClick={() => {
              setActiveTab('registration');
              setViewState('selection');
              setIsMobileMenuOpen(false);
            }}
            className={`w-full text-left px-4 py-3 rounded-lg transition-all duration-200 flex items-center group ${
              activeTab === 'registration' 
                ? 'bg-indigo-600 text-white shadow-md' 
                : 'text-indigo-300 hover:bg-indigo-800 hover:text-white'
            }`}
          >
            <span className="mr-3 text-xl">📚</span>
            <span className="font-medium">Course Registration</span>
          </button>
          
          <button
            onClick={handleLogout}
            className="w-full text-left px-4 py-3 rounded-lg text-indigo-300 hover:bg-red-600/20 hover:text-red-200 transition-all duration-200 flex items-center group mt-auto"
          >
            <span className="mr-3 text-xl">🚪</span>
            <span className="font-medium">Log Out</span>
          </button>
        </nav>
        
        <div className="p-6 text-center text-xs text-indigo-400/60">
          &copy; {new Date().getFullYear()} University Portal
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-10 overflow-y-auto bg-gray-100 mt-16 md:mt-0">
        {activeTab === 'registration' && (
          <div className="max-w-5xl mx-auto space-y-6">
            
            {/* PAGE 1: SELECTION & HISTORY */}
            {viewState === 'selection' && (
              <>
                <header className="pb-4 border-b border-gray-300">
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Course Registration</h1>
                  <p className="text-gray-500 mt-1">Manage your course registrations.</p>
                </header>

                {/* 1. Registration Form (The "Submit things" part) */}
                <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-200">
                  <div className="flex items-center mb-4">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 font-bold mr-3">1</span>
                    <h3 className="text-lg font-bold text-gray-800">Register New Courses</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="space-y-1">
                      <label className="block text-sm font-semibold text-gray-700">Session</label>
                      <select
                        value={session}
                        onChange={(e) => setSession(e.target.value)}
                        className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      >
                        {academicSessions.map((sess) => (
                          <option key={sess} value={sess}>{sess}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-sm font-semibold text-gray-700">Level</label>
                      <select
                        value={level}
                        onChange={(e) => setLevel(e.target.value)}
                        className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="100L">100 Level</option>
                        <option value="200L">200 Level</option>
                        <option value="300L">300 Level</option>
                        <option value="400L">400 Level</option>
                        <option value="500L">500 Level</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-sm font-semibold text-gray-700">Semester</label>
                      <select
                        value={semester}
                        onChange={(e) => setSemester(e.target.value)}
                        className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="Harmattan">Harmattan (First)</option>
                        <option value="Rain">Rain (Second)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-sm font-semibold text-gray-700">Department</label>
                      <input
                        type="text"
                        value={department}
                        readOnly
                        className="w-full p-3 bg-gray-200 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 cursor-not-allowed text-gray-600"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={handleShowCourses}
                      disabled={loading}
                      className="w-full md:w-auto bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-all shadow-md"
                    >
                      {loading ? 'Loading...' : 'Submit & View Courses'}
                      {!loading && <span className="ml-2">→</span>}
                    </button>
                  </div>
                </div>

                {/* 2. Registration History (The "History" part) */}
                <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-200">
                  <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-4">
                    <div className="flex items-center">
                      <span className="flex items-center justify-center w-8 h-8 rounded-full bg-purple-100 text-purple-600 font-bold mr-3">2</span>
                      <h3 className="text-lg font-bold text-gray-800">Registration History</h3>
                    </div>
                    <div className="relative w-full md:w-64">
                      <input
                        type="text"
                        placeholder="Search history..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                      />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
                    </div>
                  </div>
                  
                  {filteredHistory.length === 0 ? (
                    <div className="text-center py-6 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                      {registrationHistory.length === 0 ? "No registration history found." : "No matching records found."}
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wider font-bold">
                            <th className="p-3 border-b border-gray-200">Session</th>
                            <th className="p-3 border-b border-gray-200">Level</th>
                            <th className="p-3 border-b border-gray-200">Sem</th>
                            <th className="p-3 border-b border-gray-200">Status</th>
                            <th className="p-3 border-b border-gray-200">Action</th>
                          </tr>
                        </thead>
                        <tbody className="text-sm text-gray-700 divide-y divide-gray-100">
                          {filteredHistory.map((reg: any) => (
                            <tr key={reg._id}>
                              <td className="p-3 font-medium">{reg.session}</td>
                              <td className="p-3">{reg.level}</td>
                              <td className="p-3">{reg.semester}</td>
                              <td className="p-3">
                                <span className={`px-2 py-1 rounded-full text-xs font-bold ${reg.status === 'Approved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                  {reg.status || 'Pending'}
                                </span>
                              </td>
                              <td className="p-3 flex gap-2">
                                <button
                                  onClick={() => { setSelectedRegistration(reg); setViewState('history-details'); }}
                                  className="bg-blue-500 text-white px-3 py-1 rounded text-xs font-semibold hover:bg-blue-600 transition"
                                >
                                  View Details
                                </button>
                                <button
                                  onClick={() => { setSelectedRegistration(reg); generatePDF(reg); }}
                                  className="bg-green-600 text-white px-3 py-1 rounded text-xs font-semibold hover:bg-green-700 transition"
                                >
                                  Print Receipt
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* PAGE 3: HISTORY DETAILS */}
            {viewState === 'history-details' && selectedRegistration && (
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden animate-fade-in">
                <div className="p-6 border-b border-gray-200 bg-gray-50 flex flex-col md:flex-row justify-between items-center gap-4">
                  <div>
                    <button 
                      onClick={() => setViewState('selection')}
                      className="text-sm text-indigo-600 font-semibold hover:underline mb-2 flex items-center"
                    >
                      ← Back to Registration
                    </button>
                    <h2 className="text-xl font-bold text-gray-800">Registered Courses</h2>
                    <p className="text-sm text-gray-500">
                      {selectedRegistration.level} &bull; {selectedRegistration.semester} &bull; {selectedRegistration.session}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-sm font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                      Total Units: {selectedRegistration.courses.reduce((acc: number, curr: Course) => acc + curr.unit, 0)}
                    </div>
                    <button
                      onClick={handleDownloadPDF}
                      className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition shadow-sm flex items-center gap-2"
                    >
                      <span>⬇</span> Download PDF
                    </button>
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-100 text-gray-600 uppercase text-xs tracking-wider font-bold">
                        <th className="p-4 border-b border-gray-200">Code</th>
                        <th className="p-4 border-b border-gray-200">Title</th>
                        <th className="p-4 border-b border-gray-200">Unit</th>
                        <th className="p-4 border-b border-gray-200">Status</th>
                        <th className="p-4 border-b border-gray-200">Action</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm text-gray-700 divide-y divide-gray-100">
                      {selectedRegistration.courses.map((course: Course) => (
                        <tr key={course.code}>
                          <td className="p-4 font-bold text-indigo-600">{course.code}</td>
                          <td className="p-4 font-medium">{course.title}</td>
                          <td className="p-4">{course.unit}</td>
                          <td className="p-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                              course.status === 'Compulsory' 
                                ? 'bg-red-50 text-red-600 border-red-100' 
                                : 'bg-green-50 text-green-600 border-green-100'
                            }`}>
                              {course.status}
                            </span>
                          </td>
                          <td className="p-4">
                            {course.status !== 'Compulsory' ? (
                              <button
                                onClick={() => handleDropCourse(selectedRegistration._id, course.code)}
                                className="bg-red-500 text-white px-3 py-1 rounded text-xs font-semibold hover:bg-red-600 transition"
                              >
                                Drop
                              </button>
                            ) : (
                              <span className="text-gray-400 text-xs italic">Not droppable</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* PAGE 2: COURSE LIST (The "Next Page" part) */}
            {viewState === 'courses' && (
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden animate-fade-in">
                <div className="p-6 border-b border-gray-200 bg-gray-50 flex flex-col md:flex-row justify-between items-center gap-4">
                  <div>
                    <button 
                      onClick={() => setViewState('selection')}
                      className="text-sm text-indigo-600 font-semibold hover:underline mb-2 flex items-center"
                    >
                      ← Back to Selection
                    </button>
                    <h2 className="text-xl font-bold text-gray-800">Available Courses</h2>
                    <p className="text-sm text-gray-500">
                      {level} &bull; {semester} &bull; {session}
                    </p>
                  </div>
                  <div className="text-sm font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                    Total Units: {courses
                    .filter(c => selectedCourseCodes.includes(c.code))
                    .reduce((acc, curr) => acc + curr.unit, 0)}
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-100 text-gray-600 uppercase text-xs tracking-wider font-bold">
                        <th className="p-4 border-b border-gray-200 w-10">
                          <input 
                            type="checkbox" 
                            checked={courses.length > 0 && selectedCourseCodes.length === courses.length}
                            onChange={() => {
                              if (selectedCourseCodes.length === courses.length) {
                                // Deselect all electives, keep compulsory
                                setSelectedCourseCodes(courses.filter(c => c.status === 'Compulsory').map(c => c.code));
                              } else {
                                // Select all
                                setSelectedCourseCodes(courses.map(c => c.code));
                              }
                            }}
                            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4 cursor-pointer"
                          />
                        </th>
                        <th className="p-4 border-b border-gray-200">Code</th>
                        <th className="p-4 border-b border-gray-200">Title</th>
                        <th className="p-4 border-b border-gray-200">Unit</th>
                        <th className="p-4 border-b border-gray-200">Status</th>
                        <th className="p-4 border-b border-gray-200">Prerequisites</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm text-gray-700 divide-y divide-gray-100">
                      {courses.map((course, index) => (
                        <tr key={course.code} className={`hover:bg-indigo-50/50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                          <td className="p-4">
                            <input 
                              type="checkbox" 
                              checked={selectedCourseCodes.includes(course.code)}
                              disabled={course.status === 'Compulsory'}
                              onChange={() => {
                                setSelectedCourseCodes(prev => 
                                  prev.includes(course.code) 
                                    ? prev.filter(c => c !== course.code) 
                                    : [...prev, course.code]
                                );
                              }}
                              className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                            />
                          </td>
                          <td className="p-4 font-bold text-indigo-600">{course.code}</td>
                          <td className="p-4 font-medium">{course.title}</td>
                          <td className="p-4">{course.unit}</td>
                          <td className="p-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                              course.status === 'Compulsory' 
                                ? 'bg-red-50 text-red-600 border-red-100' 
                                : 'bg-green-50 text-green-600 border-green-100'
                            }`}>
                              {course.status}
                            </span>
                          </td>
                          <td className="p-4 text-gray-500 text-sm">
                            {course.prerequisites || 'None'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="p-6 bg-gray-50 border-t border-gray-200 flex justify-end gap-4">
                  <button
                    onClick={handleRegister}
                    className="w-full md:w-auto bg-green-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-green-700 focus:ring-4 focus:ring-green-300 transition-all shadow-md flex items-center justify-center gap-2"
                  >
                    <span>✓</span> Register Courses
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>

  );
};