import { useState } from "react";
import { createStyles, spacing, typography } from "../styles/theme";

function Profile({ wallet, profile, setProfile, applications, isAdmin, theme }) {
  const styles = createStyles(theme);
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState(profile.bio || "");
  const [photo, setPhoto] = useState(profile.photo || "");

  const completedContracts = applications.filter(
    (app) => (app.client === wallet || app.applicant === wallet) && app.isDone === true
  );

  const freelancerContracts = completedContracts.filter((app) => app.applicant === wallet);
  const freelancerRating = freelancerContracts.length > 0
    ? Math.round((freelancerContracts.reduce((acc, c) => acc + (c.rating || 5), 0) / freelancerContracts.length) * 10) / 10
    : 0;

  const clientContracts = completedContracts.filter((app) => app.client === wallet);
  const clientRating = clientContracts.length > 0
    ? Math.round((clientContracts.reduce((acc, c) => acc + (c.rating || 5), 0) / clientContracts.length) * 10) / 10
    : 0;

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 200 * 1024) {
      alert("Ukuran foto maksimal 200KB.");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result);
    reader.readAsDataURL(file);
  };

  const saveProfile = () => {
    setProfile({ bio, photo });
    setIsEditing(false);
    alert("Profile berhasil disimpan.");
  };

  if (!wallet) {
    return <main style={styles.page}><section style={styles.narrow}><div style={styles.empty}>Hubungkan wallet untuk melihat profile.</div></section></main>;
  }

  if (isAdmin) {
    return (
      <main style={styles.page}>
        <section style={styles.narrow}>
          <div style={styles.card}>
            <p style={styles.eyebrow}>Admin Profile</p>
            <h1 style={styles.title}>Administrator</h1>
            <p style={{ color: theme.textMuted, wordBreak: "break-word" }}>{wallet}</p>
            <p>Admin tidak memiliki profile publik.</p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <section style={styles.container}>
        <div style={styles.header}>
          <div>
            <p style={styles.eyebrow}>Profile</p>
            <h1 style={styles.title}>Public Profile</h1>
            <p style={styles.subtitle}>Wallet aktif: {wallet}</p>
          </div>
        </div>

        <div style={{ ...styles.card, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: spacing.xl, alignItems: "start" }}>
          <div style={{ textAlign: "center" }}>
            {photo ? (
              <img src={photo} alt="Profile" style={{ width: 144, height: 144, borderRadius: "50%", objectFit: "cover", border: `1px solid ${theme.border}` }} />
            ) : (
              <div style={{ width: 144, height: 144, borderRadius: "50%", background: theme.surfaceMuted, display: "flex", alignItems: "center", justifyContent: "center", color: theme.textMuted, fontSize: "2rem", fontWeight: 750 }}>
                TW
              </div>
            )}
            {isEditing && (
              <div style={{ marginTop: spacing.md }}>
                <input type="file" accept="image/*" onChange={handlePhotoChange} style={styles.input} />
                <p style={{ fontSize: "0.82rem", color: theme.textMuted }}>Max 200KB, JPG atau PNG.</p>
              </div>
            )}
          </div>

          <div>
            {isEditing ? (
              <>
                <textarea
                  placeholder="Tulis bio singkat tentang pengalaman dan cara kerja Anda."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  style={{ ...styles.input, minHeight: 130, resize: "vertical" }}
                />
                <div style={{ display: "flex", gap: spacing.sm, marginTop: spacing.md }}>
                  <button onClick={saveProfile} style={styles.primaryButton}>Save Profile</button>
                  <button onClick={() => setIsEditing(false)} style={styles.secondaryButton}>Cancel</button>
                </div>
              </>
            ) : (
              <>
                <h2 style={{ ...typography.h2, marginTop: 0 }}>Bio</h2>
                <p style={{ color: theme.textMuted }}>{bio || "Belum ada bio. Tambahkan bio singkat agar profile terlihat lebih terpercaya."}</p>
                <button style={styles.primaryButton} onClick={() => setIsEditing(true)}>Edit Profile</button>
              </>
            )}
          </div>
        </div>

        <section style={styles.section}>
          <h2 style={{ ...typography.h2, marginBottom: spacing.md }}>Rating</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: spacing.md }}>
            <RatingCard label="Sebagai Freelancer" value={freelancerRating} count={freelancerContracts.length} styles={styles} theme={theme} />
            <RatingCard label="Sebagai Client" value={clientRating} count={clientContracts.length} styles={styles} theme={theme} />
          </div>
          <p style={{ fontSize: "0.88rem", color: theme.textMuted }}>Rating sementara menggunakan default 5 untuk setiap kontrak selesai.</p>
        </section>

        <section style={styles.section}>
          <h2 style={{ ...typography.h2, marginBottom: spacing.md }}>Riwayat Kontrak</h2>
          {completedContracts.length === 0 ? (
            <div style={styles.empty}>Belum ada kontrak selesai.</div>
          ) : (
            <div style={{ display: "grid", gap: spacing.md }}>
              {completedContracts.map((app) => (
                <div key={app.id} style={styles.card}>
                  <strong>{app.jobTitle}</strong>
                  <p style={{ color: theme.textMuted }}>Peran: {app.client === wallet ? "Client" : "Freelancer"}</p>
                  <span style={{ ...styles.badge, color: theme.success }}>Completed</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

const RatingCard = ({ label, value, count, styles, theme }) => (
  <div style={styles.card}>
    <p style={{ margin: 0, color: theme.textMuted }}>{label}</p>
    <p style={{ margin: `${spacing.sm} 0`, fontSize: "2rem", fontWeight: 750 }}>{value > 0 ? value : "-"}</p>
    <p style={{ margin: 0, color: theme.textMuted }}>Dari {count} kontrak selesai</p>
  </div>
);

export default Profile;
