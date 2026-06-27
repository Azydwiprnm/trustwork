import { useState, useEffect } from "react";
import Chat from "../components/Chat";
import { createStyles, spacing, typography } from "../styles/theme";

function ChatList({ applications, wallet, jobs, theme }) {
  const styles = createStyles(theme);
  const [selectedContract, setSelectedContract] = useState(null);
  const [chatType, setChatType] = useState("contract");
  const [adminUsers, setAdminUsers] = useState([]);
  const [selectedAdminUser, setSelectedAdminUser] = useState(null);

  const getJob = (jobId) => jobs.find((j) => j.id === jobId);
  const isAdmin = wallet === "0xAdminXYZ789";

  useEffect(() => {
    if (!isAdmin) return;
    const users = new Set();
    applications.forEach((app) => {
      if (app.status === "accepted") {
        users.add(app.client);
        users.add(app.applicant);
      }
    });
    setAdminUsers(Array.from(users));
  }, [applications, isAdmin]);

  const activeContracts = applications.filter(
    (app) =>
      app.status === "accepted" &&
      (app.client === wallet || app.applicant === wallet) &&
      app.contractStarted === true &&
      app.isDone !== true
  );

  if (!wallet) {
    return <main style={styles.page}><section style={styles.narrow}><div style={styles.empty}>Hubungkan wallet untuk membuka messages.</div></section></main>;
  }

  return (
    <main style={styles.page}>
      <section style={styles.container}>
        <div style={styles.header}>
          <div>
            <p style={styles.eyebrow}>Communication</p>
            <h1 style={styles.title}>Messages</h1>
            <p style={styles.subtitle}>Kelola percakapan kontrak dan dukungan admin dalam satu tempat.</p>
          </div>
        </div>

        {!isAdmin && (
          <div style={{ display: "flex", gap: spacing.sm, marginBottom: spacing.lg, flexWrap: "wrap" }}>
            <button
              onClick={() => {
                setChatType("admin");
                setSelectedContract(null);
              }}
              style={chatType === "admin" ? styles.primaryButton : styles.secondaryButton}
            >
              Admin Support
            </button>
            <button
              onClick={() => {
                setChatType("contract");
                setSelectedAdminUser(null);
              }}
              style={chatType === "contract" ? styles.primaryButton : styles.secondaryButton}
            >
              Contract Chat
            </button>
          </div>
        )}

        {!isAdmin && chatType === "admin" && (
          <Chat
            contractId={`admin_${wallet}`}
            clientWallet="0xAdminXYZ789"
            freelancerWallet={wallet}
            currentWallet={wallet}
            jobTitle="Admin Support"
            isAdminChat={true}
            theme={theme}
          />
        )}

        {isAdmin && (
          <TwoColumn>
            <aside style={styles.card}>
              <h2 style={{ ...typography.h3, marginTop: 0 }}>Users</h2>
              {adminUsers.length === 0 ? (
                <div style={styles.empty}>Belum ada user yang chat dengan admin.</div>
              ) : (
                <List items={adminUsers} selected={selectedAdminUser} onSelect={setSelectedAdminUser} theme={theme} />
              )}
            </aside>
            <section>
              {selectedAdminUser ? (
                <Chat
                  contractId={`admin_${selectedAdminUser}`}
                  clientWallet="0xAdminXYZ789"
                  freelancerWallet={selectedAdminUser}
                  currentWallet={wallet}
                  jobTitle={`Chat dengan ${selectedAdminUser.slice(0, 8)}...`}
                  isAdminChat={true}
                  adminViewUser={selectedAdminUser}
                  theme={theme}
                />
              ) : (
                <div style={styles.empty}>Pilih user untuk membuka percakapan.</div>
              )}
            </section>
          </TwoColumn>
        )}

        {!isAdmin && chatType === "contract" && (
          <TwoColumn>
            <aside style={styles.card}>
              <h2 style={{ ...typography.h3, marginTop: 0 }}>Active Contracts</h2>
              {activeContracts.length === 0 ? (
                <div style={styles.empty}>Tidak ada kontrak aktif.</div>
              ) : (
                <div style={{ display: "grid", gap: spacing.sm }}>
                  {activeContracts.map((app) => {
                    const job = getJob(app.jobId);
                    return (
                      <button
                        key={app.id}
                        onClick={() => setSelectedContract(app)}
                        style={{
                          ...styles.secondaryButton,
                          textAlign: "left",
                          background: selectedContract?.id === app.id ? theme.surfaceHover : theme.surface,
                        }}
                      >
                        <strong>{job?.title || app.jobTitle}</strong>
                        <div style={{ fontSize: "0.82rem", color: theme.textMuted }}>
                          {app.client === wallet ? "Client" : "Freelancer"}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </aside>

            <section>
              {selectedContract ? (
                <Chat
                  contractId={selectedContract.id}
                  clientWallet={selectedContract.client}
                  freelancerWallet={selectedContract.applicant}
                  currentWallet={wallet}
                  jobTitle={getJob(selectedContract.jobId)?.title || selectedContract.jobTitle}
                  isAdminChat={false}
                  theme={theme}
                />
              ) : (
                <div style={styles.empty}>Pilih kontrak untuk mulai chat.</div>
              )}
            </section>
          </TwoColumn>
        )}
      </section>
    </main>
  );
}

const TwoColumn = ({ children }) => (
  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: spacing.lg, alignItems: "start" }}>
    {children}
  </div>
);

const List = ({ items, selected, onSelect, theme }) => (
  <div style={{ display: "grid", gap: spacing.sm }}>
    {items.map((item) => (
      <button
        key={item}
        onClick={() => onSelect(item)}
        style={{
          padding: `${spacing.sm} ${spacing.md}`,
          border: `1px solid ${theme.border}`,
          borderRadius: 8,
          background: selected === item ? theme.surfaceHover : theme.surface,
          color: theme.text,
          cursor: "pointer",
          textAlign: "left",
          fontWeight: 650,
        }}
      >
        {item.slice(0, 8)}...{item.slice(-6)}
      </button>
    ))}
  </div>
);

export default ChatList;
