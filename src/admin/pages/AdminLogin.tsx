
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/useAuth";

export default function AdminLogin() {
  const { signIn, signOut } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const session = await signIn({ email, password });

      if (session.profile.role !== "master_admin" && session.profile.role !== "super_admin") {
        await signOut();
        setError("This account does not have permission to access the SchoolPulse admin portal.");
        return;
      }

      navigate("/admin/dashboard");
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please check your credentials and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputStyle: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    padding: "13px 14px",
    border: "1px solid #cbd5e1",
    borderRadius: 8,
    background: "#ffffff",
    color: "#172033",
    fontSize: 15,
    outlineColor: "#187344",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        padding: "32px 16px",
        background: "#f3f8f4",
        fontFamily: "Arial, Helvetica, sans-serif",
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          width: "100%",
          maxWidth: 420,
          boxSizing: "border-box",
          background: "#ffffff",
          padding: "36px 32px",
          border: "1px solid #e1e9e2",
          borderRadius: 16,
          boxShadow: "0 12px 35px rgba(20, 60, 35, 0.10)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 30 }}>
          <div
            style={{
              width: 58,
              height: 58,
              margin: "0 auto 16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#176b3a",
              color: "#ffffff",
              borderRadius: 14,
              fontSize: 27,
              fontWeight: 700,
            }}
            aria-hidden="true"
          >
            S
          </div>

          <h1
            style={{
              margin: "0 0 8px",
              color: "#173c29",
              fontSize: 27,
              lineHeight: 1.25,
              fontWeight: 700,
            }}
          >
            SchoolPulse Yobe
          </h1>

          <p
            style={{
              margin: 0,
              color: "#64748b",
              fontSize: 14,
            }}
          >
            Digital Education Ecosystem
          </p>
        </div>

        <div style={{ marginBottom: 24 }}>
          <h2
            style={{
              margin: "0 0 8px",
              color: "#172033",
              fontSize: 21,
              textAlign: "center",
            }}
          >
            Admin Sign In
          </h2>

          <p
            style={{
              margin: 0,
              color: "#64748b",
              fontSize: 14,
              textAlign: "center",
            }}
          >
            Sign in to manage SchoolPulse content.
          </p>
        </div>

        <div style={{ marginBottom: 18 }}>
          <label
            htmlFor="admin-email"
            style={{
              display: "block",
              marginBottom: 7,
              color: "#26352c",
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            Email address
          </label>

          <input
            id="admin-email"
            name="email"
            type="email"
            placeholder="Enter your email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={loading}
            style={inputStyle}
          />
        </div>

        <div style={{ marginBottom: 20 }}>
          <label
            htmlFor="admin-password"
            style={{
              display: "block",
              marginBottom: 7,
              color: "#26352c",
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            Password
          </label>

          <input
            id="admin-password"
            name="password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={loading}
            style={inputStyle}
          />
        </div>

        {error && (
          <p
            role="alert"
            style={{
              margin: "0 0 18px",
              padding: 12,
              borderRadius: 8,
              background: "#fef2f2",
              border: "1px solid #fecaca",
              color: "#b91c1c",
              fontSize: 14,
              overflowWrap: "anywhere",
            }}
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: 14,
            background: loading ? "#719781" : "#176b3a",
            color: "#ffffff",
            border: "none",
            borderRadius: 8,
            fontSize: 15,
            fontWeight: 600,
            cursor: loading ? "wait" : "pointer",
          }}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>

        <p
          style={{
            margin: "22px 0 0",
            color: "#94a3b8",
            fontSize: 12,
            textAlign: "center",
          }}
        >
          Authorised access only.
        </p>
      </form>
    </div>
  );
}
