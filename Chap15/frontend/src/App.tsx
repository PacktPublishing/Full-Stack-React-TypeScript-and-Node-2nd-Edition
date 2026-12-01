import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AppInitializer from "./components/AppInitializer.js";
import Navbar from "./components/Navbar.js";
import ProtectedRoute from "./components/ProtectedRoute.js";
import AdminRoute from "./components/AdminRoute.js";
import LoginPage from "./pages/LoginPage.js";
import RegisterPage from "./pages/RegisterPage.js";
import PostsListPage from "./pages/PostsListPage.js";
import CreatePostPage from "./pages/CreatePostPage.js";
import AdminPage from "./pages/AdminPage.js";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <AppInitializer>
        <Navbar />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/posts"
            element={
              <ProtectedRoute>
                <PostsListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/posts/new"
            element={
              <ProtectedRoute>
                <CreatePostPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminPage />
              </AdminRoute>
            }
          />
          <Route path="*" element={<Navigate to="/posts" replace />} />
        </Routes>
      </AppInitializer>
    </BrowserRouter>
  );
}

export default App;
