import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// Layouts
import MainLayout from "../layouts/MainLayout";
import AdminLayout from "../layouts/AdminLayout";

// Public Pages (Home eagerly loaded for immediate First Meaningful Paint)
import Home from "../pages/Home";

// Lazy-loaded Public Pages
const AllVideos = lazy(() => import("../pages/AllVideos"));
const AllShorts = lazy(() => import("../pages/AllShorts"));
const AllStories = lazy(() => import("../pages/AllStories"));
const StoryDetail = lazy(() => import("../components/StoryDetail"));
const Newsletter = lazy(() => import("../components/Newsletter"));
const Login = lazy(() => import("../pages/Login"));
const Register = lazy(() => import("../pages/Register"));
const ForgotPassword = lazy(() => import("../pages/ForgotPassword"));

// Protected Route
import ProtectedRoute from "../components/ProtectedRoute";

// Admin Pages (Dashboard & Shared) - Lazy Loaded
const AdminDashboard = lazy(() => import("../pages/Admin/Dashboard"));

// Web Admin Pages - Lazy Loaded
const AdminStories = lazy(() => import("../pages/Admin/web/AdminStories"));
const AdminVideos = lazy(() => import("../pages/Admin/web/AdminVideos"));
const AdminContacts = lazy(() => import("../pages/Admin/web/AdminContacts"));
const AdminNewsletters = lazy(() => import("../pages/Admin/web/AdminNewsletters"));
const AdminUsers = lazy(() => import("../pages/Admin/web/AdminUsers"));
const AdminSettings = lazy(() => import("../pages/Admin/web/AdminSettings"));

// Mobile App Admin Pages - Lazy Loaded
const AdminAppUsers = lazy(() => import("../pages/Admin/mobile/AdminAppUsers"));
const AdminQuizzes = lazy(() => import("../pages/Admin/mobile/AdminQuiz"));
const AdminSubscriptionUsers = lazy(() => import("../pages/Admin/mobile/AdminSubscriptionUsers"));
const AdminLessonProgress = lazy(() => import("../pages/Admin/mobile/AdminLessonProgress"));

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50">
    <div className="text-center p-6">
      <div className="w-12 h-12 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
      <p className="text-amber-900 font-extrabold text-sm tracking-wide">Loading KahaniLand... ✨</p>
    </div>
  </div>
);

const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 to-pink-500">
    <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md w-full">
      <h1 className="text-6xl font-bold text-purple-600">404</h1>
      <p className="mt-3 text-gray-600 text-lg">Oops! Page Not Found</p>
      <p className="text-gray-500 text-sm mt-1">The page you're looking for doesn't exist.</p>
    </div>
  </div>
);

const AppRoutes = () => {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public Routes with MainLayout */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/stories" element={<AllStories />} />
          <Route path="/all-stories" element={<AllStories />} />
          <Route path="/story/:id" element={<StoryDetail />} />
          <Route path="/videos" element={<AllVideos />} />
          <Route path="/all-videos" element={<AllVideos />} />
          <Route path="/shorts" element={<AllShorts />} />
          <Route path="/all-shorts" element={<AllShorts />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ForgotPassword />} />
          
          {/* ✅ Newsletter route – now used by Navbar navigation */}
          <Route path="/newsletter" element={<Newsletter />} />
        </Route>

        {/* Admin Authentication Routes (Redirected to Universal Login) */}
        <Route path="/Admin-login" element={<Navigate to="/login" replace />} />
        <Route path="/admin-login" element={<Navigate to="/login" replace />} />

        {/* Protected Admin Routes (support both /Admin and /admin cleanly) */}
        <Route
          element={
            <ProtectedRoute 
              roles={["admin", "superadmin"]} 
              redirectTo="/login"
              AdminRedirect="/login"
              unauthorizedRedirect="/"
            />
          }
        >
          {["/Admin", "/admin"].map((adminBasePath) => (
            <Route key={adminBasePath} path={adminBasePath} element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="subscription-users" element={<AdminSubscriptionUsers />} />
              <Route path="subscriptions" element={<AdminSubscriptionUsers />} />
              <Route path="lesson-progress" element={<AdminLessonProgress />} />
              <Route path="progress" element={<AdminLessonProgress />} />
              <Route path="app-users" element={<AdminAppUsers />} />
              <Route path="quizzes" element={<AdminQuizzes />} />
              <Route path="quiz" element={<Navigate to={`${adminBasePath}/quizzes`} replace />} />

              {/* Redirect deleted mobile module URLs to unified Lesson Progress */}
              <Route path="nursery" element={<Navigate to={`${adminBasePath}/lesson-progress`} replace />} />
              <Route path="shapes" element={<Navigate to={`${adminBasePath}/lesson-progress`} replace />} />
              <Route path="rhymes" element={<Navigate to={`${adminBasePath}/lesson-progress`} replace />} />
              <Route path="classes" element={<Navigate to={`${adminBasePath}/lesson-progress`} replace />} />
              <Route path="subjects" element={<Navigate to={`${adminBasePath}/lesson-progress`} replace />} />
              <Route path="alphabet" element={<Navigate to={`${adminBasePath}/lesson-progress`} replace />} />
              <Route path="animals" element={<Navigate to={`${adminBasePath}/lesson-progress`} replace />} />
              <Route path="birds" element={<Navigate to={`${adminBasePath}/lesson-progress`} replace />} />
              <Route path="coloring" element={<Navigate to={`${adminBasePath}/lesson-progress`} replace />} />
              <Route path="drawing" element={<Navigate to={`${adminBasePath}/lesson-progress`} replace />} />
              <Route path="vegetables" element={<Navigate to={`${adminBasePath}/lesson-progress`} replace />} />
              <Route path="chapters" element={<Navigate to={`${adminBasePath}/lesson-progress`} replace />} />
              <Route path="lessons" element={<Navigate to={`${adminBasePath}/lesson-progress`} replace />} />
              <Route path="stories" element={<AdminStories />} />
              <Route path="videos" element={<AdminVideos />} />
              <Route path="contacts" element={<AdminContacts />} />
              <Route path="newsletters" element={<AdminNewsletters />} />
              <Route path="users" element={<AdminUsers />} /> 
              <Route path="settings" element={<AdminSettings />} />
            </Route>
          ))}
        </Route>

        {/* 404 Catch-All Route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;