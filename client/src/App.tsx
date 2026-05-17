import { Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { useThemeStore } from "./store/useThemeStore";

// ── Layouts ────────────────────────────────────────────────
import MainLayout from "./layouts/MainLayout";
import AdminLayout from "./layouts/AdminLayout";

// ── Public pages ───────────────────────────────────────────
import Home from "./pages/Home";
import ProjectDetail from "./pages/ProjectDetail";
import BlogList from "./pages/BlogList";
import BlogPost from "./pages/BlogPost";
import StoreList from "./pages/StoreList";
import ProductDetail from "./pages/ProductDetail";

// ── Admin pages ────────────────────────────────────────────
import AdminLogin from "./pages/admin/Login";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminProfile from "./pages/admin/Profile";
import AdminSkills from "./pages/admin/Skill";
import AdminExperience from "./pages/admin/Experience";
import AdminEducation from "./pages/admin/Education";
import AdminProjects from "./pages/admin/Projects";
import AdminProducts from "./pages/admin/Products";
import AdminBlog from "./pages/admin/Blog";
import AdminTestimonials from "./pages/admin/Testimonials";
import AdminMessages from "./pages/admin/Messages";
import AdminSettings from "./pages/admin/Settings";

export default function App() {
  const { isDark } = useThemeStore();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  return (
    <Routes>
      {/* ════════════════════════════════════════════════
            PUBLIC — wrapped by MainLayout
            path="/" scopes all children under root so
            "projects/:id" can never match "/admin/projects"
        ════════════════════════════════════════════════ */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="projects/:id" element={<ProjectDetail />} />
        <Route path="blog" element={<BlogList />} />
        <Route path="blog/:slug" element={<BlogPost />} />
        <Route path="store" element={<StoreList />} />
        <Route path="store/:id" element={<ProductDetail />} />
      </Route>

      {/* ════════════════════════════════════════════════
            ADMIN LOGIN — standalone (no sidebar)
        ════════════════════════════════════════════════ */}
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* ════════════════════════════════════════════════
            ADMIN — wrapped by AdminLayout (JWT-guarded)
        ════════════════════════════════════════════════ */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="profile" element={<AdminProfile />} />
        <Route path="skills" element={<AdminSkills />} />
        <Route path="experience" element={<AdminExperience />} />
        <Route path="education" element={<AdminEducation />} />
        <Route path="projects" element={<AdminProjects />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="blog" element={<AdminBlog />} />
        <Route path="testimonials" element={<AdminTestimonials />} />
        <Route path="messages" element={<AdminMessages />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      {/* Catch-all → home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
