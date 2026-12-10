import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import ProtectedRoute from "./components/ProtectedRoute";
import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import UploadPage from "./pages/UploadPage";
import Dashboard from "./pages/Dashboard";

const AppShell = ({ children, searchQuery, onSearchChange }) => {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#09090B]">
      <Sidebar searchQuery={searchQuery} onSearchChange={onSearchChange} />
      <div className="pl-[240px]">
        {children}
      </div>
    </div>
  );
};

const App = () => {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <AppShell searchQuery={searchQuery} onSearchChange={setSearchQuery}>
                <Dashboard searchQuery={searchQuery} onSearchChange={setSearchQuery} />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/upload"
          element={
            <ProtectedRoute>
              <AppShell searchQuery={searchQuery} onSearchChange={setSearchQuery}>
                <UploadPage />
              </AppShell>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
