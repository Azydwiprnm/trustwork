import { Link } from "react-router-dom";
import { spacing, borderRadius } from "../styles/theme";

function Navbar({
  wallet,
  connectWallet,
  switchToDummy,
  disconnectWallet,
  isAdmin,
  theme,
  themeMode,
  toggleTheme,
}) {
  const linkStyle = {
    color: theme.textMuted,
    textDecoration: "none",
    fontWeight: 650,
    fontSize: "0.92rem",
    padding: `${spacing.xs} 0`,
  };

  const buttonBase = {
    padding: `${spacing.sm} ${spacing.md}`,
    border: "none",
    borderRadius: borderRadius.md,
    cursor: "pointer",
    fontSize: "0.9rem",
    fontWeight: 650,
  };

  return (
    <nav
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: spacing.lg,
        padding: `${spacing.md} ${spacing.xl}`,
        backgroundColor: theme.surface,
        borderBottom: `1px solid ${theme.border}`,
        position: "sticky",
        top: 0,
        zIndex: 100,
        flexWrap: "wrap",
      }}
    >
      <div style={{ display: "flex", gap: spacing.lg, alignItems: "center", flexWrap: "wrap" }}>
        <Link to="/" style={{ color: theme.text, textDecoration: "none" }}>
          <h1 style={{ fontSize: "1.25rem", fontWeight: 750, color: theme.text, margin: 0 }}>
            TrustWork
          </h1>
        </Link>
        <div style={{ display: "flex", gap: spacing.md, flexWrap: "wrap" }}>
          {!isAdmin && <Link to="/" style={linkStyle}>Dashboard</Link>}
          <Link to="/jobs" style={linkStyle}>Jobs</Link>
          {!isAdmin && <Link to="/freelancers" style={linkStyle}>Applications</Link>}
          {!isAdmin && <Link to="/profile" style={linkStyle}>Profile</Link>}
          {!isAdmin && <Link to="/applicants" style={linkStyle}>Applicants</Link>}
          <Link to="/agreement" style={linkStyle}>Agreements</Link>
          <Link to="/chat" style={linkStyle}>Messages</Link>
        </div>
      </div>

      <div style={{ display: "flex", gap: spacing.sm, alignItems: "center", flexWrap: "wrap" }}>
        <button
          onClick={toggleTheme}
          style={{
            ...buttonBase,
            backgroundColor: theme.surfaceMuted,
            color: theme.text,
            border: `1px solid ${theme.border}`,
          }}
        >
          {themeMode === "light" ? "Dark mode" : "Light mode"}
        </button>

        {wallet ? (
          <>
            <span style={{ fontSize: "0.88rem", color: theme.textMuted }}>
              {wallet.slice(0, 6)}...{wallet.slice(-4)}
              {isAdmin && " · Admin"}
            </span>
            <button
              onClick={disconnectWallet}
              style={{
                ...buttonBase,
                backgroundColor: theme.danger,
                color: theme.mode === "dark" ? "#210707" : theme.inverse,
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <button
              onClick={connectWallet}
              style={{
                ...buttonBase,
                backgroundColor: theme.primary,
                color: theme.mode === "dark" ? "#08111f" : theme.inverse,
              }}
            >
              Connect Wallet
            </button>
            <select
              onChange={(e) => switchToDummy(e.target.value)}
              defaultValue=""
              style={{
                padding: `${spacing.sm} ${spacing.md}`,
                border: `1px solid ${theme.border}`,
                borderRadius: borderRadius.md,
                backgroundColor: theme.surface,
                color: theme.text,
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              <option value="">Demo account</option>
              <option value="client">Client</option>
              <option value="freelancer">Freelancer</option>
              <option value="admin">Admin</option>
            </select>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
