import { useNavigate } from "react-router-dom";
import { createStyles, spacing, typography } from "../styles/theme";

function Dashboard({ jobs, applications, wallet, isAdmin, theme }) {
  const navigate = useNavigate();
  const styles = createStyles(theme);

  const resetAllData = () => {
    if (window.confirm("Reset semua data TrustWork?")) {
      localStorage.removeItem("jobs");
      localStorage.removeItem("applications");
      localStorage.removeItem("profile");
      alert("Data berhasil direset.");
      window.location.reload();
    }
  };

  if (!wallet) {
    return (
      <main style={styles.page}>
        <section style={{ ...styles.narrow, textAlign: "center", paddingTop: spacing.xxl }}>
          <p style={styles.eyebrow}>Workspace</p>
          <h1 style={styles.title}>Selamat datang di TrustWork</h1>
          <p style={styles.subtitle}>Hubungkan wallet atau gunakan akun demo untuk mulai mengelola pekerjaan, aplikasi, dan kontrak.</p>
        </section>
      </main>
    );
  }

  if (isAdmin) {
    return (
      <main style={styles.page}>
        <section style={styles.narrow}>
          <div style={styles.header}>
            <div>
              <p style={styles.eyebrow}>Admin</p>
              <h1 style={styles.title}>Operational Dashboard</h1>
              <p style={styles.subtitle}>Pantau data platform dan lakukan reset hanya untuk kebutuhan demo atau pengujian.</p>
            </div>
            <button onClick={resetAllData} style={styles.dangerButton}>Reset Data</button>
          </div>
        </section>
      </main>
    );
  }

  const pendingForClient = applications.filter((app) => app.client === wallet && app.status === "pending");
  const pendingForFreelancer = applications.filter((app) => app.applicant === wallet && app.status === "pending");
  const activeContracts = applications.filter(
    (app) =>
      (app.client === wallet || app.applicant === wallet) &&
      app.status === "accepted" &&
      app.contractStarted === true &&
      app.isDone !== true
  );
  const getJob = (jobId) => jobs.find((j) => j.id === jobId);

  return (
    <main style={styles.page}>
      <section style={styles.container}>
        <div style={styles.header}>
          <div>
            <p style={styles.eyebrow}>Dashboard</p>
            <h1 style={styles.title}>Ringkasan pekerjaan</h1>
            <p style={styles.subtitle}>Wallet aktif: {wallet.slice(0, 6)}...{wallet.slice(-4)}</p>
          </div>
          <button onClick={resetAllData} style={styles.dangerButton}>Reset Data</button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: spacing.md }}>
          <Metric label="Open jobs" value={jobs.length} styles={styles} />
          <Metric label="Pending review" value={pendingForClient.length + pendingForFreelancer.length} styles={styles} />
          <Metric label="Active contracts" value={activeContracts.length} styles={styles} />
        </div>

        <Section title="Available Jobs" styles={styles}>
          {jobs.length === 0 ? (
            <Empty text="Belum ada job yang dipublikasikan." styles={styles} />
          ) : (
            <div style={{ display: "grid", gap: spacing.md }}>
              {jobs.map((job) => (
                <JobCard key={job.id} job={job} onClick={() => navigate(`/jobs/${job.id}`)} wallet={wallet} styles={styles} theme={theme} />
              ))}
            </div>
          )}
        </Section>

        <Section title="Pending Applications" styles={styles}>
          {pendingForClient.length === 0 && pendingForFreelancer.length === 0 ? (
            <Empty text="Tidak ada aplikasi yang menunggu keputusan." styles={styles} />
          ) : (
            <div style={{ display: "grid", gap: spacing.md }}>
              {pendingForClient.map((app) => <PendingCard key={app.id} app={app} job={getJob(app.jobId)} role="client" navigate={navigate} styles={styles} theme={theme} />)}
              {pendingForFreelancer.map((app) => <PendingCard key={app.id} app={app} job={getJob(app.jobId)} role="freelancer" navigate={navigate} styles={styles} theme={theme} />)}
            </div>
          )}
        </Section>

        <Section title="Active Contracts" styles={styles}>
          {activeContracts.length === 0 ? (
            <Empty text="Belum ada kontrak aktif." styles={styles} />
          ) : (
            <div style={{ display: "grid", gap: spacing.md }}>
              {activeContracts.map((app) => {
                const job = getJob(app.jobId);
                return (
                  <div key={app.id} style={styles.card}>
                    <h3 style={{ ...typography.h3, margin: 0 }}>{job?.title || app.jobTitle}</h3>
                    <p style={{ color: theme.textMuted }}>Role: {app.client === wallet ? "Client" : "Freelancer"}</p>
                    <span style={{ ...styles.badge, color: theme.success }}>Started</span>
                    <div style={{ marginTop: spacing.md }}>
                      <button onClick={() => navigate("/agreement")} style={styles.primaryButton}>Open Agreement</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Section>
      </section>
    </main>
  );
}

const Metric = ({ label, value, styles }) => (
  <div style={styles.card}>
    <p style={{ margin: 0, color: styles.subtitle.color, fontSize: "0.9rem" }}>{label}</p>
    <p style={{ margin: `${spacing.xs} 0 0`, fontSize: "2rem", fontWeight: 750 }}>{value}</p>
  </div>
);

const Section = ({ title, children, styles }) => (
  <section style={styles.section}>
    <h2 style={{ ...typography.h2, margin: `0 0 ${spacing.md}` }}>{title}</h2>
    {children}
  </section>
);

const Empty = ({ text, styles }) => <div style={styles.empty}>{text}</div>;

const JobCard = ({ job, onClick, wallet, styles, theme }) => (
  <button
    onClick={onClick}
    style={{ ...styles.card, textAlign: "left", width: "100%", cursor: "pointer", color: theme.text }}
  >
    <h3 style={{ ...typography.h3, margin: 0 }}>{job.title}</h3>
    <p style={{ color: theme.textMuted, marginBottom: spacing.sm }}>{job.description}</p>
    <div style={{ display: "flex", justifyContent: "space-between", gap: spacing.md, flexWrap: "wrap" }}>
      <strong>{job.budget}</strong>
      {wallet && job.owner === wallet && <span style={{ ...styles.badge, color: theme.success }}>Owned by you</span>}
    </div>
  </button>
);

const PendingCard = ({ app, job, role, navigate, styles, theme }) => (
  <div style={styles.card}>
    <h3 style={{ ...typography.h3, marginTop: 0 }}>{job?.title || app.jobTitle}</h3>
    <p style={{ color: theme.textMuted }}>{role === "client" ? `Freelancer: ${app.applicant}` : `Client: ${app.client}`}</p>
    <span style={styles.badge}>Pending</span>
    <div style={{ marginTop: spacing.md }}>
      <button onClick={() => navigate(role === "client" ? "/applicants" : `/jobs/${app.jobId}`)} style={styles.primaryButton}>
        {role === "client" ? "Review Applicants" : "View Job"}
      </button>
    </div>
  </div>
);

export default Dashboard;
