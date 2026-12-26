import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/useAuth";

export default function AdminDashboard() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setIsLoggingOut(true);
    setLogoutError("");

    try {
      await signOut();
      navigate("/admin/login");
    } catch (error: unknown) {
      setLogoutError(
        error instanceof Error && error.message
          ? error.message
          : "Unable to log out. Please try again."
      );
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <div
      style={{
        padding: 40,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 16,
          marginBottom: 24,
        }}
      >
        <h1
          style={{
            flex: "1 1 280px",
            margin: 0,
            textAlign: "left",
          }}
        >
          SchoolPulse Admin Dashboard
        </h1>

        <button
          className="button primary"
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          style={{
            flex: "0 0 auto",
            minHeight: 44,
            padding: "12px 20px",
            opacity: isLoggingOut ? 0.6 : 1,
            cursor: isLoggingOut ? "wait" : "pointer",
          }}
        >
          Log out
        </button>
      </div>

      {logoutError && <p role="alert">{logoutError}</p>}

      <p>Welcome to SchoolPulse Yobe.</p>

      <p>You are successfully signed in.</p>
    </div>
  );
}