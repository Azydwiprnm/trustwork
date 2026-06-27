import { useParams } from "react-router-dom";
import { useState } from "react";
import { createStyles, spacing, typography } from "../styles/theme";

function JobDetail({ jobs, applications, setApplications, wallet, isAdmin, theme }) {
  const { id } = useParams();
  const styles = createStyles(theme);
  const job = jobs.find((j) => j.id === Number(id));
  const [showForm, setShowForm] = useState(false);
  const [cvFile, setCvFile] = useState(null);
  const [cvFileName, setCvFileName] = useState("");

  if (!job) {
    return <main style={styles.page}><section style={styles.narrow}><div style={styles.empty}>Job tidak ditemukan.</div></section></main>;
  }

  const isClient = wallet && job.owner === wallet;
  const alreadyApplied = applications.some((app) => app.jobId === job.id && app.applicant === wallet);

  const parseBudget = (budgetStr) => {
    if (!budgetStr) return 0;
    return Number(budgetStr.replace(/[^0-9]/g, ""));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      alert("Hanya file PDF yang diperbolehkan.");
      e.target.value = "";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      alert("Ukuran file maksimal 2MB.");
      e.target.value = "";
      return;
    }
    setCvFile(file);
    setCvFileName(file.name);
  };

  const handleSubmit = () => {
    if (!wallet) {
      alert("Hubungkan wallet untuk apply job.");
      return;
    }
    if (isAdmin) {
      alert("Admin tidak bisa apply job.");
      return;
    }
    if (isClient) {
      alert("Anda tidak bisa apply ke job sendiri.");
      return;
    }
    if (alreadyApplied) {
      alert("Anda sudah apply ke job ini.");
      return;
    }
    if (!cvFile) {
      alert("Upload CV PDF terlebih dahulu.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const newApplication = {
        id: Date.now(),
        jobId: job.id,
        jobTitle: job.title,
        status: "pending",
        applicant: wallet,
        client: job.owner,
        jobBudget: parseBudget(job.budget),
        milestones: [],
        escrow: 0,
        contractStarted: false,
        isDone: false,
        cvFile: reader.result,
        cvFileName,
      };
      setApplications([...applications, newApplication]);
      alert("Aplikasi berhasil dikirim.");
      setShowForm(false);
      setCvFile(null);
      setCvFileName("");
    };
    reader.readAsDataURL(cvFile);
  };

  return (
    <main style={styles.page}>
      <section style={styles.narrow}>
        <div style={styles.header}>
          <div>
            <p style={styles.eyebrow}>Job Detail</p>
            <h1 style={styles.title}>{job.title}</h1>
            <p style={styles.subtitle}>{job.description}</p>
          </div>
        </div>

        <div style={styles.card}>
          <div style={{ display: "grid", gap: spacing.md }}>
            <div>
              <p style={{ margin: 0, color: theme.textMuted }}>Budget</p>
              <strong style={{ fontSize: "1.35rem" }}>{job.budget}</strong>
            </div>
            <div>
              <p style={{ margin: 0, color: theme.textMuted }}>Client wallet</p>
              <p style={{ margin: `${spacing.xs} 0 0`, wordBreak: "break-word" }}>{job.owner}</p>
            </div>
          </div>

          <div style={{ marginTop: spacing.lg }}>
            {!wallet && <p style={{ color: theme.danger }}>Hubungkan wallet untuk apply job.</p>}
            {isAdmin && <p style={{ color: theme.warning }}>Admin tidak dapat apply job.</p>}
            {isClient && <span style={{ ...styles.badge, color: theme.success }}>Your job</span>}
            {!isClient && wallet && !isAdmin && alreadyApplied && <span style={styles.badge}>Application sent</span>}

            {!isClient && wallet && !isAdmin && !alreadyApplied && (
              !showForm ? (
                <button style={{ ...styles.primaryButton, marginTop: spacing.md }} onClick={() => setShowForm(true)}>Apply Job</button>
              ) : (
                <div style={{ marginTop: spacing.md, paddingTop: spacing.md, borderTop: `1px solid ${theme.border}` }}>
                  <h2 style={{ ...typography.h2, marginTop: 0 }}>Submit Application</h2>
                  <label style={{ display: "block", marginBottom: spacing.sm, color: theme.textMuted }}>Upload CV (PDF, max 2MB)</label>
                  <input type="file" accept="application/pdf" onChange={handleFileChange} style={styles.input} />
                  {cvFileName && <p style={{ color: theme.success }}>{cvFileName}</p>}
                  <button onClick={handleSubmit} style={{ ...styles.primaryButton, marginTop: spacing.md }}>Submit CV</button>
                </div>
              )
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

export default JobDetail;
