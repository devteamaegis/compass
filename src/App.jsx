import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthProvider";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import LandingPage from "./pages/LandingPage";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import Onboarding from "./pages/Onboarding";
import Loading from "./pages/Loading";
import Dashboard from "./pages/Dashboard";
import Roadmap from "./pages/Roadmap";
import Opportunities from "./pages/Opportunities";
import Mentors from "./pages/Mentors";
import Profile from "./pages/Profile";
import StyleGuide from "./pages/StyleGuide";

// The flow is deliberate: land -> sign up -> onboarding -> roadmap -> dashboard
// as home. ProtectedRoute enforces it so nobody reaches a personalized screen
// before Compass has anything to personalize with.
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Onboarding is behind auth but ahead of the onboarding gate itself. */}
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute requireOnboarding={false}>
                <Onboarding />
              </ProtectedRoute>
            }
          />
          <Route
            path="/loading"
            element={
              <ProtectedRoute>
                <Loading />
              </ProtectedRoute>
            }
          />

          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/roadmap" element={<ProtectedRoute><Roadmap /></ProtectedRoute>} />
          <Route path="/opportunities" element={<ProtectedRoute><Opportunities /></ProtectedRoute>} />
          <Route path="/mentors" element={<ProtectedRoute><Mentors /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

          {/* Design-system reference. Dev only — it ships no product value and
              would just be a stray public page in production. */}
          {import.meta.env.DEV && <Route path="/styleguide" element={<StyleGuide />} />}

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
