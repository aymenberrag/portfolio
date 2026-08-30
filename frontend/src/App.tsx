import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/context/ToastContext";
import { ProtectedRoute } from "@/components/admin/ProtectedRoute";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { ResourceManagerPage } from "@/components/admin/ResourceManagerPage";

import { PublicPortfolio } from "@/pages/PublicPortfolio";
import { AdminLogin } from "@/pages/admin/AdminLogin";
import { DashboardHome } from "@/pages/admin/DashboardHome";
import { MessagesPage } from "@/pages/admin/MessagesPage";
import { ProfilePage } from "@/pages/admin/ProfilePage";
import { SettingsPage } from "@/pages/admin/SettingsPage";

import { projectsConfig } from "@/config/adminProjects";
import { skillsConfig } from "@/config/adminSkills";
import { experienceConfig } from "@/config/adminExperience";
import { educationConfig } from "@/config/adminEducation";
import { servicesConfig } from "@/config/adminServices";
import { socialsConfig } from "@/config/adminSocials";

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<PublicPortfolio />} />

              <Route path="/admin/login" element={<AdminLogin />} />

              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute>
                    <AdminLayout>
                      <DashboardHome />
                    </AdminLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/dashboard/messages"
                element={
                  <ProtectedRoute>
                    <AdminLayout>
                      <MessagesPage />
                    </AdminLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/dashboard/projects"
                element={
                  <ProtectedRoute>
                    <AdminLayout>
                      <ResourceManagerPage config={projectsConfig} />
                    </AdminLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/dashboard/skills"
                element={
                  <ProtectedRoute>
                    <AdminLayout>
                      <ResourceManagerPage config={skillsConfig} />
                    </AdminLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/dashboard/experience"
                element={
                  <ProtectedRoute>
                    <AdminLayout>
                      <ResourceManagerPage config={experienceConfig} />
                    </AdminLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/dashboard/education"
                element={
                  <ProtectedRoute>
                    <AdminLayout>
                      <ResourceManagerPage config={educationConfig} />
                    </AdminLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/dashboard/services"
                element={
                  <ProtectedRoute>
                    <AdminLayout>
                      <ResourceManagerPage config={servicesConfig} />
                    </AdminLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/dashboard/socials"
                element={
                  <ProtectedRoute>
                    <AdminLayout>
                      <ResourceManagerPage config={socialsConfig} />
                    </AdminLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/dashboard/profile"
                element={
                  <ProtectedRoute>
                    <AdminLayout>
                      <ProfilePage />
                    </AdminLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/dashboard/settings"
                element={
                  <ProtectedRoute>
                    <AdminLayout>
                      <SettingsPage />
                    </AdminLayout>
                  </ProtectedRoute>
                }
              />

              <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}
