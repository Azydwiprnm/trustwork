import { useNavigate } from "react-router-dom";
import { createStyles, spacing, typography } from "../styles/theme";

function Applicants({ jobs, applications, setApplications, wallet, isAdmin, theme }) {
  const navigate = useNavigate();
  const styles = createStyles(theme);

  if (isAdmin) {
    return <main style={styles.page}><section style={styles.narrow}><div style={styles.empty}>Admin tidak memiliki akses ke halaman ini.</div></section></main>;
  }

  if (!wallet) {
    return <main style={styles.page}><section style={styles.narrow}><div style={styles.empty}>Hubungkan wallet untuk melihat applicants.</div></section></main>;
  }

  const clientApplications = applications.filter((app) => app.client === wallet);
  const getJob = (jobId) => jobs.find((job) => job.id === jobId);

  const handleAccept = (applicationId) => {
    if (!wallet) { alert("Hubungkan wallet terlebih dahulu."); return; }
    const selected = applications.find((app) => app.id === applicationId);
    if (!selected) { alert("Application tidak ditemukan."); return; }
    if (selected.client !== wallet) { alert("Hanya client pemilik job yang bisa menerima freelancer."); return; }
    if (selected.status !== "pending") { alert("Application ini sudah diproses."); return; }
    const updated = applications.map((app) => {
      if (app.jobId === selected.jobId && app.id !== selected.id) return { ...app, status: "rejected" };
      if (app.id === selected.id) return { ...app, status: "accepted" };
      return app;
    });
    setApplications(updated);
    alert("Freelancer berhasil diterima.");
    navigate("/agreement");
  };

  const handleReject = (applicationId) => {
    if (!wallet) return;
    const selected = applications.find((app) => app.id === applicationId);
    if (!selected || selected.client !== wallet) return;
    if (selected.status !== "pending") { alert("Application sudah diproses."); return; }
    setApplications(applications.map((app) => app.id === selected.id ? { ...app, status: "rejected" } : app));
    alert("Freelancer ditolak.");
  };

  const viewCV = (cvFile) => {
    if (!cvFile) { alert("CV tidak tersedia karena file hanya disimpan sementara."); return; }
    const win = window.open();
    win.document.write(`<iframe src="${cvFile}" width="100%" height="100%" style="border:none;"></iframe>`);
  };

  return (
    <main style={styles.page}>
      <section style={styles.container}>
        <div style={styles.header}>
          <div>
            <p style={styles.eyebrow}>Hiring</p>
            <h1 style={styles.title}>Applicants</h1>
            <p style={styles.subtitle}>Review kandidat, lihat CV, dan pilih freelancer untuk memulai agreement.</p>
          </div>
        </div>

        {clientApplications.length === 0 ? (
          <div style={styles.empty}>Belum ada applicant untuk job milik wallet ini.</div>
        ) : (
          <div style={{ display: "grid", gap: spacing.md }}>
            {clientApplications.map((app) => {
              const job = getJob(app.jobId);
              return (
                <div key={app.id} style={styles.card}>
                  <h3 style={{ ...typography.h3, marginTop: 0 }}>{job?.title || app.jobTitle}</h3>
                  <p style={{ color: theme.textMuted }}><strong>Freelancer:</strong> {app.applicant}</p>
                  <span style={styles.badge}>{app.status}</span>
                  {app.cvFileName && <p style={{ color: theme.textMuted }}><strong>CV:</strong> {app.cvFileName}</p>}
                  <div style={{ marginTop: spacing.md, display: "flex", gap: spacing.sm, flexWrap: "wrap" }}>
                    {app.cvFile && <button onClick={() => viewCV(app.cvFile)} style={styles.secondaryButton}>View CV</button>}
                    {app.client === wallet && app.status === "pending" && (
                      <>
                        <button onClick={() => handleAccept(app.id)} style={styles.primaryButton}>Accept</button>
                        <button onClick={() => handleReject(app.id)} style={styles.dangerButton}>Reject</button>
                      </>
                    )}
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

export default Applicants;
