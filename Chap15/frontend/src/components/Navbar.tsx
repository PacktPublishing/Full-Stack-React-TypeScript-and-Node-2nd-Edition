import { Link, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store/hooks.js";
import { logout } from "../store/authSlice.js";

// Top navigation. Shows Login/Register when logged out, Posts/New Post/Logout
// when authenticated, and an Admin link only for ADMIN users.
function Navbar() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const user = useAppSelector((state) => state.auth.user);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate("/login");
  };

  return (
    <nav>
      <Link to="/posts">Home</Link>
      {!isAuthenticated && (
        <>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </>
      )}
      {isAuthenticated && (
        <>
          <Link to="/posts">Posts</Link>
          <Link to="/posts/new">New Post</Link>
          {user?.role === "ADMIN" && <Link to="/admin">Admin</Link>}
          <button type="button" onClick={handleLogout}>
            Logout
          </button>
        </>
      )}
    </nav>
  );
}

export default Navbar;
