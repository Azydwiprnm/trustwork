import { useNavigate } from "react-router-dom";
import { createStyles, spacing, typography } from "../styles/theme";

const statusLabel = {
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Rejected",
};

function Freelancers({ applications, jobs, wallet, isAdmin, theme }) {
  const navigate = useNavigate();
  const styles = createStyles(theme);

  if (isAdmin) {
    return <main style={styles.page}><section style={styles.narrow}><div style={styles.empty}>Admin tidak memiliki akses ke halaman ini.</div></section></main>;
  }

  if (!wallet) {
    return <main style={styles.page}><section style={styles.narrow}><div style={styles.empty}>Hubungkan wallet untuk melihat aplikasi Anda.</div></section></main>;
  }

  const myApplications = applications.filter((app) => app.applicant === wallet);
  const getJob = (jobId) => jobs.find((j) => j.id === jobId);

  return (
    <main style={styles.page}>
      <section style={styles.container}>
        <div style={styles.header}>
          <div>
            <p style={styles.eyebrow}>Freelancer</p>
            <h1 style={styles.title}>My Applications</h1>
            <p style={styles.subtitle}>Pantau status aplikasi dan akses kontrak yang sudah diterima.</p>
          </div>
        </div>

        {myApplications.length === 0 ? (
          <div style={styles.empty}>Anda belum mengirim aplikasi ke job mana pun.</div>
        ) : (
          <div style={{ display: "grid", gap: spacing.md }}>
            {myApplications.map((app) => {
              const job = getJob(app.jobId);
              return (
                <div key={app.id} style={styles.card}>
                  <h3 style={{ ...typography.h3, marginTop: 0 }}>{job?.title || app.jobTitle}</h3>
                  <p style={{ color: theme.textMuted }}><strong>Client:</strong> {app.client}</p>
                  <span style={styles.badge}>{statusLabel[app.status] || app.status}</span>
                  {app.cvFileName && <p style={{ color: theme.textMuted }}><strong>CV:</strong> {app.cvFileName}</p>}
                  <div style={{ marginTop: spacing.md, display: "flex", gap: spacing.sm, flexWrap: "wrap" }}>
                    {job && <button onClick={() => navigate(`/jobs/${job.id}`)} style={styles.secondaryButton}>View Job</button>}
                    {app.status === "accepted" && <button onClick={() => navigate("/agreement")} style={styles.primaryButton}>Open Agreement</button>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export default Freelancers;
