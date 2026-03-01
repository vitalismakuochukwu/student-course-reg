import { Routes, Route } from 'react-router-dom';
import LandingPage from './componet/LandingPage';
import StudentLogin from './componet/StudentLogin';
import StudentRegister from './componet/StudentRegister';
import StudentDashboardPage from './componet/StudentDashboardPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage/>} />
      <Route path="/login" element={<StudentLogin />} />
      <Route path="/register" element={<StudentRegister />} />
      <Route path="/dashboard" element={<StudentDashboardPage />} />
    </Routes>
  );
}

export default App;