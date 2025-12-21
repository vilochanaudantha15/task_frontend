import React, { Suspense, lazy, useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Header from "./components/NavBar";
import Menubar from "./components/Menubar.jsx";

/* =========================
   LAZY LOADED PAGES
========================= */
const Login = lazy(() => import("./pages/Login/Login"));
const SignUp = lazy(() => import("./pages/Register/Register"));
const LandingPage = lazy(() => import("./pages/Landing/Landing"));
const ProfileCard = lazy(() => import("./components/profile/Profile"));

const Dashboard = lazy(() => import("./components/Dashboard"));
const Branches = lazy(() => import("./components/Branches"));
const Category = lazy(() => import("./components/Category"));
const BranchCategory = lazy(() => import("./components/BranchCategory"));
const AddInventory = lazy(() => import("./components/AddInventory"));
const ItemView = lazy(() => import("./components/ItemView"));
const ItemEdit = lazy(() => import("./components/ItemEdit"));

/* =========================
   PROTECTED ROUTE
========================= */
const ProtectedRoute = ({ element }) => {
  const authToken = sessionStorage.getItem("authToken");
  return authToken ? element : <Navigate to="/login" replace />;
};

/* =========================
   APP
========================= */
const App = () => {
  const [user, setUser] = useState(null);

  // Restore user on refresh
  useEffect(() => {
    const storedUser = sessionStorage.getItem("userData");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  return (
    <Router>

      {/* Show Header & Menu ONLY after login */}
      {user && <Header />}
      {user && <Menubar />}

      <Suspense
        fallback={
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "100vh",
              background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
            }}
          >
            <div
              style={{
                width: "50px",
                height: "50px",
                border: "3px solid rgba(255,255,255,0.3)",
                borderTopColor: "#38bdf8",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
              }}
            />
            <style>{`
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            `}</style>
          </div>
        }
      >
        <Routes>

          {/* ===== PUBLIC ===== */}
          <Route path="/" element={<LandingPage />} />

          <Route
            path="/login"
            element={
              user ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <Login setUser={setUser} />
              )
            }
          />

          <Route
            path="/signup"
            element={
              user ? <Navigate to="/dashboard" replace /> : <SignUp />
            }
          />

          {/* ===== DASHBOARD ===== */}
          <Route
            path="/dashboard"
            element={<ProtectedRoute element={<Dashboard />} />}
          />

          <Route
            path="/inventory-dashboard"
            element={<ProtectedRoute element={<Dashboard />} />}
          />

          {/* ===== INVENTORY ===== */}
          <Route
            path="/branches"
            element={<ProtectedRoute element={<Branches />} />}
          />

          <Route
            path="/branches/:branchId/categories"
            element={<ProtectedRoute element={<Category />} />}
          />

          <Route
            path="/branches/:branchId/categories/:categoryId"
            element={<ProtectedRoute element={<BranchCategory />} />}
          />

          <Route
            path="/branches/:branchId/categories/:categoryId/add"
            element={<ProtectedRoute element={<AddInventory />} />}
          />

          <Route
            path="/items/:itemId"
            element={<ProtectedRoute element={<ItemView />} />}
          />

          <Route
            path="/items/:itemId/edit"
            element={<ProtectedRoute element={<ItemEdit />} />}
          />

          {/* ===== PROFILE ===== */}
          <Route
            path="/profile"
            element={<ProtectedRoute element={<ProfileCard />} />}
          />

          {/* ===== FALLBACK ===== */}
          <Route
            path="*"
            element={
              <Navigate to={user ? "/dashboard" : "/login"} replace />
            }
          />

        </Routes>
      </Suspense>

      <ToastContainer
        position="top-center"
        autoClose={1000}
        hideProgressBar
        theme="colored"
      />
    </Router>
  );
};

export default App;
