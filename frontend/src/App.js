import React from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import Login from './pages/login';
import './App.css'; 
import MY_COURSES from './pages/MyCourses.jsx';
import CourseOverview from './pages/CourseOverview.jsx';
import Home from './pages/home.jsx';
import CourseManagement from './pages/CourseManagement.jsx';
import CourseContent from './pages/CourseContent.jsx';
import Profile from './pages/profile.jsx';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Router>
      <Routes>      
        {/* Public route */}
        <Route path="/" element={<Login />} />

        {/* Student routes */}
        <Route path="/home" element={
          <ProtectedRoute allowedRole="student">
            <Home />
          </ProtectedRoute>
        } />
        <Route path="/my_courses" element={
          <ProtectedRoute allowedRole="student">
            <MY_COURSES />
          </ProtectedRoute>
        } />
        <Route path="/CourseOverview" element={
          <ProtectedRoute allowedRole="student">
            <CourseOverview />
          </ProtectedRoute>
        } />

        {/* Instructor routes */}
        <Route path="/Coursemanagement" element={
          <ProtectedRoute allowedRole="instructor">
            <CourseManagement />
          </ProtectedRoute>
        } />

        {/* Shared routes (accessible by both roles) */}
        <Route path="/Coursecontent" element={
          <ProtectedRoute>
            <CourseContent />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />

        {/* Catch all route - redirect to appropriate dashboard */}
        <Route path="*" element={
          <ProtectedRoute>
            {({ userRole }) => (
              <Navigate to={userRole === 'student' ? '/home' : '/Coursemanagement'} replace />
            )}
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
