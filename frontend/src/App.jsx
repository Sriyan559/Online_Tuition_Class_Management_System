import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import DashboardLayout from './components/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import SmartChatbot from './components/SmartChatbot';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';
import ParentDashboard from './pages/ParentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Students from './pages/Students';
import Classes from './pages/Classes';
import Attendance from './pages/Attendance';
import Payments from './pages/Payments';
import Scheduling from './pages/Scheduling';
import Exams from './pages/Exams';
import Announcements from './pages/Announcements';
import AuditLogs from './pages/AuditLogs';
import StudentResults from './pages/StudentResults';
import StudentExams from './pages/StudentExams';
import Lessons from './pages/Lessons';
import Home from './pages/Home';
import Settings from './pages/Settings';
import Finance from './pages/Finance';
import PublicClasses from './pages/PublicClasses';
import LearningSuite from './pages/LearningSuite';
import Blogs from './pages/Blogs';
import Contact from './pages/Contact';

function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <AuthProvider>
          <Routes>
            {/* Root URL (localhost) loads Home first */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/classes-public" element={<PublicClasses />} />
            <Route path="/learning-suite" element={<LearningSuite />} />
            <Route path="/blogs" element={<Blogs />} />
            <Route path="/contact" element={<Contact />} />

            {/* Only signed-up members who have logged in can access dashboard */}
            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
                <Route path="/student-dashboard" element={<StudentDashboard />} />
                <Route path="/parent-dashboard" element={<ParentDashboard />} />
                <Route path="/admin-dashboard" element={<AdminDashboard />} />
                <Route path="/students" element={<Students />} />
                <Route path="/classes" element={<Classes />} />
                <Route path="/lessons" element={<Lessons />} />
                <Route path="/attendance" element={<Attendance />} />
                <Route path="/payments" element={<Payments />} />
                <Route path="/scheduling" element={<Scheduling />} />
                <Route path="/exams" element={<Exams />} />
                <Route path="/announcements" element={<Announcements />} />
                <Route path="/student-exams" element={<StudentExams />} />
                <Route path="/student-results" element={<StudentResults />} />
                <Route path="/audit-logs" element={<AuditLogs />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/finance" element={<Finance />} />
              </Route>
            </Route>

            {/* Unknown paths open home page first */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <SmartChatbot />
        </AuthProvider>
      </ErrorBoundary>
    </BrowserRouter>
  );
}

export default App;
