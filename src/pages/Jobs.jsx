import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createStyles, spacing, typography } from "../styles/theme";

const formatRupiah = (value) => {
  if (!value) return "";
  const num = value.replace(/[^0-9]/g, "");
  return "Rp" + new Intl.NumberFormat("id-ID").format(num);
};

function Jobs({ jobs, setJobs, wallet, isAdmin, theme }) {
  const navigate = useNavigate();
  const styles = createStyles(theme);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [budget, setBudget] = useState("");

  const handleCreateJob = () => {
    if (isAdmin) {
      alert("Admin tidak dapat membuat job.");
      return;
    }
    if (!wallet) {
      alert("Hubungkan wallet terlebih dahulu.");
      return;
    }
    if (!title || !description || !budget) {
      alert("Lengkapi semua field.");
      return;
    }
    const newJob = {
      id: Date.now(),
      title,
      description,
      budget: budget.startsWith("Rp") ? budget : "Rp" + budget,
      owner: wallet,
    };
    setJobs([...jobs, newJob]);
    setTitle("");
    setDescription("");
    setBudget("");
    alert("Job berhasil dipublikasikan.");
  };

  const handleDeleteJob = (jobId) => {
    if (!isAdmin) return;
    if (window.confirm("Hapus job ini?")) {
      setJobs(jobs.filter((j) => j.id !== jobId));
      alert("Job berhasil dihapus.");
    }
  };

  return (
    <main style={styles.page}>
      <section style={styles.container}>
        <div style={styles.header}>
          <div>
            <p style={styles.eyebrow}>Marketplace</p>
            <h1 style={styles.title}>Jobs</h1>
            <p style={styles.subtitle}>Publikasikan pekerjaan dengan ruang lingkup, deskripsi, dan budget yang jelas.</p>
          </div>
        </div>

        {!isAdmin && (
          <div style={{ ...styles.card, marginBottom: spacing.xl }}>
            <h2 style={{ ...typography.h2, marginTop: 0 }}>Create Job</h2>
            {!wallet && <p style={{ color: theme.danger }}>Hubungkan wallet untuk membuat job baru.</p>}
            <div style={{ display: "grid", gap: spacing.md }}>
              <input
                type="text"
                placeholder="Job title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={styles.input}
              />
              <textarea
                placeholder="Describe the scope, deliverables, and expectations"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{ ...styles.input, minHeight: "120px", resize: "vertical" }}
              />
              <input
                type="text"
                placeholder="Budget"
                value={budget}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^0-9]/g, "");
                  setBudget(formatRupiah(raw));
                }}
                style={styles.input}
              />
              <div>
                <button onClick={handleCreateJob} style={styles.primaryButton}>Post Job</button>
              </div>
            </div>
          </div>
        )}

        {jobs.length === 0 ? (
          <div style={styles.empty}>Belum ada job yang tersedia.</div>
        ) : (
          <div style={{ display: "grid", gap: spacing.md }}>
            {jobs.map((job) => (
              <div key={job.id} style={styles.card}>
                <button
                  onClick={() => navigate(`/jobs/${job.id}`)}
                  style={{
                    display: "block",
                    width: "100%",
                    padding: 0,
                    border: "none",
                    background: "transparent",
                    color: theme.text,
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <h3 style={{ ...typography.h3, margin: 0 }}>{job.title}</h3>
                  <p style={{ color: theme.textMuted }}>{job.description}</p>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: spacing.md, flexWrap: "wrap" }}>
                    <strong>{job.budget}</strong>
                    {wallet && job.owner === wallet && <span style={{ ...styles.badge, color: theme.success }}>Your job</span>}
                  </div>
                </button>
                {isAdmin && (
                  <button onClick={() => handleDeleteJob(job.id)} style={{ ...styles.dangerButton, marginTop: spacing.md }}>
                    Delete Job
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Jobs;
