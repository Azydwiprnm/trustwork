import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { colors, spacing, borderRadius, shadows, palettes, createStyles } from "../styles/theme";

// Format dan parse Rupiah
const formatRupiah = (value) => {
  if (!value) return "";
  const num = String(value).replace(/[^0-9]/g, "");
  return "Rp" + new Intl.NumberFormat("id-ID").format(num);
};

const parseRupiah = (value) => {
  if (!value) return 0;
  return Number(String(value).replace(/[^0-9]/g, ""));
};

// Komponen styling helpers
const Card = ({ children, style }) => (
  <div style={{ ...cardStyle, ...style }}>{children}</div>
);

const Input = (props) => <input {...props} style={{ ...inputStyle, ...props.style }} />;
const Textarea = (props) => <textarea {...props} style={{ ...inputStyle, ...props.style }} />;

const ButtonPrimary = ({ children, ...props }) => (
  <button {...props} style={{ ...buttonPrimary, ...props.style }}>{children}</button>
);

const ButtonDanger = ({ children, ...props }) => (
  <button {...props} style={{ ...buttonDanger, ...props.style }}>{children}</button>
);

const ButtonSecondary = ({ children, ...props }) => (
  <button {...props} style={{ ...buttonSecondary, ...props.style }}>{children}</button>
);

// Styles
const cardStyle = {
  padding: spacing.lg,
  border: `1px solid ${colors.grayLight}`,
  borderRadius: borderRadius.md,
  marginBottom: spacing.md,
  backgroundColor: colors.white,
  boxShadow: shadows.sm,
};

const inputStyle = {
  width: '100%',
  padding: spacing.md,
  marginBottom: spacing.md,
  border: `1px solid ${colors.grayLight}`,
  borderRadius: borderRadius.md,
  fontSize: '1rem',
  boxSizing: 'border-box',
};

const buttonPrimary = {
  padding: `${spacing.sm} ${spacing.lg}`,
  backgroundColor: colors.primary,
  color: colors.white,
  border: 'none',
  borderRadius: borderRadius.md,
  cursor: 'pointer',
  fontSize: '1rem',
  fontWeight: '500',
  transition: 'background 0.2s',
};

const buttonDanger = {
  ...buttonPrimary,
  backgroundColor: colors.danger,
};

const buttonSecondary = {
  ...buttonPrimary,
  backgroundColor: colors.secondary,
};

const modalOverlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  background: 'rgba(0,0,0,0.5)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000,
};

const modalContentStyle = {
  background: colors.white,
  padding: spacing.xl,
  borderRadius: borderRadius.lg,
  width: '500px',
  maxHeight: '80vh',
  overflow: 'auto',
  boxShadow: shadows.lg,
};

// ==================== KOMPONEN UTAMA ====================
function Agreement({ applications, setApplications, wallet, jobs, isAdmin, theme = palettes.light }) {
  const navigate = useNavigate();
  const styles = createStyles(theme);
  const [selectedContractId, setSelectedContractId] = useState(null);
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [payment, setPayment] = useState("");
  const [milestoneDesc, setMilestoneDesc] = useState("");
  const [timeLeft, setTimeLeft] = useState({});

  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [submitMilestoneId, setSubmitMilestoneId] = useState(null);
  const [submitTitle, setSubmitTitle] = useState("");
  const [submitDesc, setSubmitDesc] = useState("");
  const [submitAttachment, setSubmitAttachment] = useState(null);
  const [submitLink, setSubmitLink] = useState("");
  const [submitFileName, setSubmitFileName] = useState("");

  const [showRevisionForm, setShowRevisionForm] = useState(false);
  const [revisionMilestoneId, setRevisionMilestoneId] = useState(null);
  const [revisionDesc, setRevisionDesc] = useState("");

  const [showReportForm, setShowReportForm] = useState(false);
  const [reportMilestoneId, setReportMilestoneId] = useState(null);
  const [reportDesc, setReportDesc] = useState("");

  const [showAppealForm, setShowAppealForm] = useState(false);
  const [appealMilestoneId, setAppealMilestoneId] = useState(null);
  const [appealDesc, setAppealDesc] = useState("");

  // Timer
  useEffect(() => {
    const interval = setInterval(() => {
      if (!wallet) return;
      const contracts = applications.filter(
        (app) =>
          app.status === "accepted" &&
          (isAdmin || app.client === wallet || app.applicant === wallet)
      );
      const newTimeLeft = {};
      contracts.forEach((contract) => {
        (contract.milestones || []).forEach((m) => {
          if (m.status === "pending_review" && m.reviewDeadline) {
            const diff = m.reviewDeadline - Date.now();
            newTimeLeft[m.id] = diff > 0 ? diff : 0;
          }
        });
      });
      setTimeLeft(newTimeLeft);
    }, 1000);
    return () => clearInterval(interval);
  }, [applications, wallet, isAdmin]);

  const contracts = useMemo(() => {
    if (isAdmin) {
      return applications.filter((app) => app.status === "accepted");
    }
    return applications.filter(
      (app) =>
        app.status === "accepted" &&
        (app.client === wallet || app.applicant === wallet)
    );
  }, [applications, isAdmin, wallet]);

  useEffect(() => {
    if (contracts.length > 0 && !selectedContractId) {
      setSelectedContractId(contracts[0].id);
    }
  }, [contracts, selectedContractId]);

  // Auto-done
  useEffect(() => {
    if (!wallet) return;
    if (contracts.length === 0) return;
    const contract = contracts.find((c) => c.id === selectedContractId) || contracts[0];
    if (!contract) return;
    const milestones = contract.milestones || [];
    const contractStarted = contract.contractStarted || false;
    const isDone = contract.isDone || false;
    const allMilestonesPaid = milestones.length > 0 && milestones.every((m) => m.status === "paid");

    if (contractStarted && allMilestonesPaid && !isDone) {
      const updatedApplications = applications.map((app) => {
        if (app.id === contract.id) return { ...app, isDone: true };
        return app;
      });
      setApplications(updatedApplications);
      alert("🎉 Semua milestone selesai! Kontrak telah selesai.");
    }
  }, [applications, selectedContractId, wallet, setApplications, contracts]);

  if (!wallet) {
    return <main style={styles.page}><section style={styles.narrow}><div style={styles.empty}>Hubungkan wallet untuk membuka agreement.</div></section></main>;
  }

  if (contracts.length === 0) {
    return <main style={styles.page}><section style={styles.narrow}><div style={styles.empty}>Tidak ada kontrak aktif.</div></section></main>;
  }

  const contract = contracts.find((c) => c.id === selectedContractId) || contracts[0];
  const isClient = contract.client === wallet;
  const isFreelancer = contract.applicant === wallet;

  const milestones = contract.milestones || [];
  const escrow = contract.escrow || 0;
  const contractStarted = contract.contractStarted || false;
  const isDone = contract.isDone || false;
  const jobBudget = contract.jobBudget || 0;

  const totalPayment = milestones.reduce((acc, m) => acc + (Number(m.payment) || 0), 0);
  const allMilestonesApproved = milestones.length > 0 && milestones.every((m) => m.status === "approved");

  const canLockFunds = totalPayment > 0 && totalPayment === jobBudget && allMilestonesApproved;

  const paymentNum = parseRupiah(payment);
  const newTotal = totalPayment + paymentNum;
  const isOverBudget = paymentNum > 0 && newTotal > jobBudget;
  const isBudgetExceeded = totalPayment >= jobBudget && jobBudget > 0;
  const isAddDisabled = isOverBudget || isBudgetExceeded || totalPayment >= jobBudget;

  const updateContract = (updatedData) => {
    const updatedApplications = applications.map((app) => {
      if (app.id === contract.id) return { ...app, ...updatedData };
      return app;
    });
    setApplications(updatedApplications);
  };

  // ===== FUNGSI =====
  const addMilestone = () => {
    if (!isClient || isAdmin) {
      alert("Hanya client yang bisa membuat milestone.");
      return;
    }
    if (contractStarted) {
      alert("Contract sudah dimulai. Milestone tidak bisa ditambah.");
      return;
    }
    if (!title || !deadline || !payment || !milestoneDesc) {
      alert("Isi semua field termasuk deskripsi milestone!");
      return;
    }
    if (paymentNum <= 0) {
      alert("Payment harus lebih dari 0.");
      return;
    }
    if (isOverBudget || isBudgetExceeded) {
      alert(`Total payment melebihi budget! Budget: ${formatRupiah(String(jobBudget))}`);
      return;
    }
    const newMilestone = {
      id: Date.now(),
      title,
      deadline,
      description: milestoneDesc,
      payment: paymentNum,
      status: "pending_review",
      reviewDeadline: Date.now() + 30 * 60 * 1000,
      submission: null,
      report: null,
      appeal: null,
      adminDecision: null
    };
    updateContract({ milestones: [...milestones, newMilestone] });
    setTitle("");
    setDeadline("");
    setPayment("");
    setMilestoneDesc("");
  };

  const approveMilestoneByFreelancer = (milestoneId) => {
    if (!isFreelancer || isAdmin) {
      alert("Hanya freelancer yang bisa menyetujui milestone.");
      return;
    }
    const m = milestones.find((mil) => mil.id === milestoneId);
    if (!m) return;
    if (m.status !== "pending_review") {
      alert("Milestone ini tidak dalam status review.");
      return;
    }
    if (Date.now() > m.reviewDeadline) {
      alert("Waktu review sudah habis (30 menit). Milestone ini dibatalkan.");
      const updated = milestones.map((mil) =>
        mil.id === milestoneId ? { ...mil, status: "expired" } : mil
      );
      updateContract({ milestones: updated });
      return;
    }
    const updated = milestones.map((mil) =>
      mil.id === milestoneId ? { ...mil, status: "approved" } : mil
    );
    updateContract({ milestones: updated });
    alert("Milestone disetujui oleh freelancer.");
  };

  const startContract = () => {
    if (!isClient || isAdmin) {
      alert("Hanya client yang bisa lock funds.");
      return;
    }
    if (milestones.length === 0) {
      alert("Tambahkan milestone dulu!");
      return;
    }
    if (contractStarted) {
      alert("Contract sudah dimulai.");
      return;
    }
    if (!allMilestonesApproved) {
      alert("Semua milestone harus disetujui freelancer terlebih dahulu.");
      return;
    }
    if (totalPayment !== jobBudget) {
      alert(`Total payment (${formatRupiah(String(totalPayment))}) harus sama persis dengan budget (${formatRupiah(String(jobBudget))})!`);
      return;
    }
    updateContract({
      escrow: totalPayment,
      contractStarted: true,
      isDone: false
    });
    alert("Dana masuk ke escrow!");
  };

  const openSubmitForm = (milestoneId) => {
    setSubmitMilestoneId(milestoneId);
    setShowSubmitForm(true);
    setSubmitTitle("");
    setSubmitDesc("");
    setSubmitAttachment(null);
    setSubmitLink("");
    setSubmitFileName("");
  };

  const handleAttachmentChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("Ukuran file maksimal 5MB.");
      e.target.value = "";
      return;
    }
    setSubmitAttachment(file);
    setSubmitFileName(file.name);
  };

  const submitWork = () => {
    if (!isFreelancer || isAdmin) {
      alert("Hanya freelancer yang bisa submit work.");
      return;
    }
    if (!contractStarted) {
      alert("Contract belum dimulai.");
      return;
    }
    if (!submitTitle || !submitDesc) {
      alert("Isi title dan description work!");
      return;
    }
    if (!submitAttachment) {
      alert("Upload attachment (file)!");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result;
      const submission = {
        title: submitTitle,
        description: submitDesc,
        attachment: base64,
        fileName: submitFileName,
        link: submitLink || ""
      };
      const updatedMilestones = milestones.map((m) => {
        if (m.id === submitMilestoneId) return { ...m, status: "submitted", submission };
        return m;
      });
      updateContract({ milestones: updatedMilestones });
      alert("Work berhasil disubmit!");
      setShowSubmitForm(false);
      setSubmitMilestoneId(null);
      setSubmitAttachment(null);
      setSubmitFileName("");
    };
    reader.readAsDataURL(submitAttachment);
  };

  const approveWork = (milestoneId) => {
    if (!isClient || isAdmin) {
      alert("Hanya client yang bisa approve.");
      return;
    }
    if (!contractStarted) return;
    const m = milestones.find((mil) => mil.id === milestoneId);
    if (!m || m.status !== "submitted") return;
    const updated = milestones.map((mil) =>
      mil.id === milestoneId ? { ...mil, status: "paid" } : mil
    );
    updateContract({
      milestones: updated,
      escrow: escrow - Number(m.payment)
    });
    alert("Work approved, payment released.");
  };

  const openRevisionForm = (milestoneId) => {
    setRevisionMilestoneId(milestoneId);
    setShowRevisionForm(true);
    setRevisionDesc("");
  };

  const requestRevision = () => {
    if (!isClient || isAdmin) {
      alert("Hanya client yang bisa request revision.");
      return;
    }
    if (!contractStarted) return;
    if (!revisionDesc) {
      alert("Wajib mengisi deskripsi revisi!");
      return;
    }
    const m = milestones.find((mil) => mil.id === revisionMilestoneId);
    if (!m || m.status !== "submitted") return;
    const updated = milestones.map((mil) =>
      mil.id === revisionMilestoneId
        ? { ...mil, status: "revision", revisionDesc: revisionDesc }
        : mil
    );
    updateContract({ milestones: updated });
    alert("Revision requested with description.");
    setShowRevisionForm(false);
    setRevisionMilestoneId(null);
    setRevisionDesc("");
  };

  const openReportForm = (milestoneId) => {
    setReportMilestoneId(milestoneId);
    setShowReportForm(true);
    setReportDesc("");
  };

  const submitReport = async () => {
    if (!isFreelancer) {
      alert("Hanya freelancer yang bisa melapor.");
      return;
    }
    if (!reportDesc.trim()) {
      alert("Isi deskripsi laporan!");
      return;
    }
    const m = milestones.find((mil) => mil.id === reportMilestoneId);
    if (!m) return;
    if (m.report) {
      alert("Laporan sudah dikirim untuk milestone ini.");
      return;
    }
    const updated = milestones.map((mil) =>
      mil.id === reportMilestoneId
        ? { 
            ...mil, 
            report: {
              freelancer: wallet,
              description: reportDesc,
              timestamp: Date.now()
            },
            status: "reported"
          }
        : mil
    );
    updateContract({ milestones: updated });
    alert("✅ Laporan berhasil dikirim! Client akan menerima notifikasi.");
    setShowReportForm(false);
    setReportMilestoneId(null);
    setReportDesc("");

    try {
      const roomId = `admin_${wallet}`;
      const messagesRef = collection(db, "chats", roomId, "messages");
      await addDoc(messagesRef, {
        text: `🚨 **LAPORAN MILESTONE** 🚨\n\nJob: ${contract.jobTitle}\nMilestone: ${m.title}\nDeskripsi: ${m.description}\nPayment: ${formatRupiah(String(m.payment))}\nDeadline: ${m.deadline}\n\nLaporan: ${reportDesc}`,
        sender: wallet,
        timestamp: serverTimestamp(),
        senderRole: "freelancer"
      });
    } catch (error) {
      console.error("Error sending admin notification:", error);
    }
  };

  const handleClientAppeal = (milestoneId) => {
    setAppealMilestoneId(milestoneId);
    setShowAppealForm(true);
    setAppealDesc("");
  };

  const submitAppeal = () => {
    if (!isClient) {
      alert("Hanya client yang bisa banding.");
      return;
    }
    if (!appealDesc.trim()) {
      alert("Isi deskripsi banding!");
      return;
    }
    const m = milestones.find((mil) => mil.id === appealMilestoneId);
    if (!m) return;
    if (!m.report) {
      alert("Tidak ada laporan untuk milestone ini.");
      return;
    }
    if (m.appeal) {
      alert("Banding sudah dikirim.");
      return;
    }
    const updated = milestones.map((mil) =>
      mil.id === appealMilestoneId
        ? { 
            ...mil, 
            appeal: {
              client: wallet,
              description: appealDesc,
              timestamp: Date.now(),
              status: "pending"
            }
          }
        : mil
    );
    updateContract({ milestones: updated });
    alert("✅ Banding dikirim! Admin akan memutuskan.");
    setShowAppealForm(false);
    setAppealMilestoneId(null);
    setAppealDesc("");
  };

  const clientAcceptReport = (milestoneId) => {
    if (!isClient) return;
    const m = milestones.find((mil) => mil.id === milestoneId);
    if (!m) return;
    if (!m.report) return;
    if (m.appeal) return;
    const updated = milestones.map((mil) =>
      mil.id === milestoneId
        ? { 
            ...mil, 
            appeal: {
              client: wallet,
              description: "Client menerima laporan tanpa banding.",
              timestamp: Date.now(),
              status: "accepted"
            },
            status: "approved"
          }
        : mil
    );
    updateContract({ milestones: updated });
    alert("✅ Laporan diterima. Milestone akan dilanjutkan.");
  };

  const adminApproveMilestone = (milestoneId) => {
    if (!isAdmin) return;
    const m = milestones.find((mil) => mil.id === milestoneId);
    if (!m) return;
    if (m.status !== "reported" && m.status !== "submitted") {
      alert("Milestone tidak dalam status yang bisa di-approve.");
      return;
    }
    const updated = milestones.map((mil) =>
      mil.id === milestoneId
        ? { ...mil, status: "approved", adminDecision: "approve" }
        : mil
    );
    updateContract({ milestones: updated });
    alert("✅ Milestone disetujui oleh admin.");
  };

  const adminReviseMilestone = (milestoneId) => {
    if (!isAdmin) return;
    const m = milestones.find((mil) => mil.id === milestoneId);
    if (!m) return;
    if (m.status !== "reported" && m.status !== "submitted") {
      alert("Milestone tidak dalam status yang bisa direvisi.");
      return;
    }
    const updated = milestones.map((mil) =>
      mil.id === milestoneId
        ? { 
            ...mil, 
            status: "pending_review", 
            reviewDeadline: Date.now() + 30 * 60 * 1000,
            adminDecision: "revise",
            report: null,
            appeal: null
          }
        : mil
    );
    updateContract({ milestones: updated });
    alert("🔄 Admin meminta revisi milestone. Freelancer harus review ulang.");
  };

  const formatTime = (ms) => {
    if (ms <= 0) return "Expired";
    const totalSec = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSec / 60);
    const seconds = totalSec % 60;
    return `${minutes}m ${seconds}s left`;
  };

  // ==================== RENDER ====================
  return (
    <main style={styles.page}>
    <section style={styles.container}>
      <div style={styles.header}>
        <div>
          <p style={styles.eyebrow}>Agreement</p>
          <h1 style={styles.title}>Contract Workspace</h1>
          <p style={styles.subtitle}>Kelola milestone, escrow, submission, revisi, dan dispute dalam satu alur kerja.</p>
        </div>
      </div>
      {isAdmin && <p style={{ color: colors.primary }}>Admin view - semua kontrak terlihat.</p>}

      <div style={{ marginBottom: spacing.xl }}>
        <h3>Pilih Project:</h3>
        <select
          value={selectedContractId || ""}
          onChange={(e) => setSelectedContractId(Number(e.target.value))}
          style={{
            padding: spacing.md,
            width: '300px',
            borderRadius: borderRadius.md,
            border: `1px solid ${colors.grayLight}`,
            fontSize: '1rem',
          }}
        >
          {contracts.map((c) => (
            <option key={c.id} value={c.id}>
              {c.jobTitle} - {c.client === wallet ? "Client" : "Freelancer"} {c.isDone ? "✅ Done" : c.contractStarted ? "🚀 Started" : "⏳ Not started"}
            </option>
          ))}
        </select>
      </div>

      <Card>
        <h2 style={{ marginTop: 0 }}>{contract.jobTitle}</h2>
        <p><strong>Client:</strong> {contract.client}</p>
        <p><strong>Freelancer:</strong> {contract.applicant}</p>
        <p><strong>Your role:</strong> {isAdmin ? "Admin" : isClient ? "Client" : "Freelancer"}</p>
        <p><strong>Contract status:</strong> {isDone ? "✅ Done" : contractStarted ? "🚀 Started" : "⏳ Not started"}</p>
        <p><strong>Job Budget:</strong> {formatRupiah(String(jobBudget))}</p>
        <p><strong>Total Milestone:</strong> {formatRupiah(String(totalPayment))}</p>
        {!contractStarted && !isDone && !isAdmin && (
          <p><strong>Catatan:</strong> Total payment harus sama persis dengan budget ({formatRupiah(String(jobBudget))}) untuk lock funds.</p>
        )}
        {isDone && <p style={{ color: colors.success }}>🎉 Kontrak telah selesai!</p>}
        {contractStarted && !isDone && !isAdmin && (
          <ButtonPrimary onClick={() => navigate("/chat")} style={{ marginTop: spacing.sm }}>💬 Buka Chat</ButtonPrimary>
        )}
      </Card>

      {!isAdmin && isClient && !contractStarted && !isDone && (
        <Card style={{ marginBottom: spacing.xl }}>
          <h2>Create Milestone</h2>
          <Input placeholder="Milestone title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Textarea placeholder="Description milestone" value={milestoneDesc} onChange={(e) => setMilestoneDesc(e.target.value)} style={{ height: '80px' }} />
          <Input type="date" placeholder="Deadline" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          <Input
            type="text"
            placeholder="Payment"
            value={payment ? formatRupiah(payment) : ""}
            onChange={(e) => {
              const raw = e.target.value.replace(/[^0-9]/g, "");
              setPayment(raw);
            }}
            style={{
              borderColor: isOverBudget || isBudgetExceeded ? colors.danger : colors.grayLight,
              backgroundColor: isOverBudget || isBudgetExceeded ? colors.surfaceMuted : colors.white,
            }}
          />
          {isOverBudget && <p style={{ color: colors.danger }}>⚠️ Total payment ({formatRupiah(String(newTotal))}) melebihi budget ({formatRupiah(String(jobBudget))})!</p>}
          {isBudgetExceeded && !isOverBudget && <p style={{ color: colors.danger }}>⚠️ Budget sudah habis! Total milestone: {formatRupiah(String(totalPayment))}</p>}
          <ButtonPrimary onClick={addMilestone} disabled={isAddDisabled} style={{ opacity: isAddDisabled ? 0.5 : 1, cursor: isAddDisabled ? 'not-allowed' : 'pointer' }}>Add Milestone</ButtonPrimary>
        </Card>
      )}

      <div>
        <h2>Milestones</h2>
        {milestones.length === 0 && <p>Belum ada milestone.</p>}
        {milestones.map((m) => (
          <Card key={m.id}>
            <p><strong>{m.title}</strong></p>
            <p><em>{m.description}</em></p>
            <p>Deadline: {m.deadline}</p>
            <p>Payment: {formatRupiah(String(m.payment))}</p>
            <p>
              Status:
              {m.status === "pending_review" && " ⏳ Waiting for freelancer review"}
              {m.status === "approved" && " ✅ Approved by freelancer"}
              {m.status === "submitted" && " 📤 Submitted by freelancer"}
              {m.status === "paid" && " ✅ Paid"}
              {m.status === "expired" && " ⏰ Expired (review timeout)"}
              {m.status === "revision" && " 🔄 Revision requested"}
              {m.status === "reported" && " 🚨 Reported to admin"}
            </p>

            {m.report && (
              <div style={{ padding: spacing.md, background: colors.surfaceMuted, border: `1px solid ${colors.warning}`, borderRadius: borderRadius.md, marginTop: spacing.sm }}>
                <p><strong>🚨 Laporan dari Freelancer:</strong></p>
                <p>{m.report.description}</p>
                <p style={{ fontSize: '0.8rem', color: colors.grayDark }}>Dilaporkan oleh: {m.report.freelancer.slice(0,6)}...{m.report.freelancer.slice(-4)}</p>
              </div>
            )}

            {m.appeal && (
              <div style={{ padding: spacing.md, background: colors.surfaceMuted, border: `1px solid ${colors.info}`, borderRadius: borderRadius.md, marginTop: spacing.sm }}>
                <p><strong>📝 Banding dari Client:</strong></p>
                <p>{m.appeal.description}</p>
                <p style={{ fontSize: '0.8rem', color: colors.grayDark }}>Status: {m.appeal.status === "pending" ? "⏳ Menunggu Admin" : m.appeal.status === "accepted" ? "✅ Diterima" : "❌ Ditolak"}</p>
              </div>
            )}

            {!isAdmin && m.status === "pending_review" && isFreelancer && (
              <div style={{ marginTop: spacing.sm }}>
                <p style={{ color: colors.primary }}>⏱️ {formatTime(timeLeft[m.id] || 0)}</p>
                <ButtonPrimary onClick={() => approveMilestoneByFreelancer(m.id)}>Setujui Milestone</ButtonPrimary>
                <ButtonDanger onClick={() => openReportForm(m.id)} style={{ marginLeft: spacing.sm }}>🚨 Lapor Admin</ButtonDanger>
              </div>
            )}

            {!isAdmin && isClient && m.report && !m.appeal && m.status === "reported" && (
              <div style={{ marginTop: spacing.sm }}>
                <p style={{ color: colors.danger }}>⚠️ Ada laporan dari freelancer untuk milestone ini.</p>
                <ButtonPrimary onClick={() => clientAcceptReport(m.id)} style={{ marginRight: spacing.sm }}>Terima Laporan</ButtonPrimary>
                <ButtonSecondary onClick={() => handleClientAppeal(m.id)}>Banding</ButtonSecondary>
              </div>
            )}

            {!isAdmin && isFreelancer && contractStarted && !isDone && m.status === "approved" && (
              <ButtonPrimary onClick={() => openSubmitForm(m.id)} style={{ marginTop: spacing.sm }}>Submit Work</ButtonPrimary>
            )}

            {!isAdmin && isFreelancer && contractStarted && !isDone && m.status === "revision" && (
              <div style={{ marginTop: spacing.sm }}>
                <p style={{ color: colors.danger }}><strong>Revisi diperlukan:</strong> {m.revisionDesc}</p>
                <ButtonPrimary onClick={() => openSubmitForm(m.id)}>Resubmit Work</ButtonPrimary>
              </div>
            )}

            {!isAdmin && isClient && contractStarted && !isDone && m.status === "submitted" && (
              <div style={{ marginTop: spacing.sm }}>
                <ButtonPrimary onClick={() => approveWork(m.id)} style={{ marginRight: spacing.sm }}>Approve & Pay</ButtonPrimary>
                <ButtonSecondary onClick={() => openRevisionForm(m.id)}>Request Revision</ButtonSecondary>
              </div>
            )}

            {isAdmin && (m.status === "reported" || m.status === "submitted") && (
              <div style={{ marginTop: spacing.sm }}>
                <ButtonPrimary onClick={() => adminApproveMilestone(m.id)} style={{ marginRight: spacing.sm, backgroundColor: colors.success }}>✅ Approve</ButtonPrimary>
                <ButtonSecondary onClick={() => adminReviseMilestone(m.id)}>🔄 Minta Revisi</ButtonSecondary>
              </div>
            )}

            {m.submission && m.submission.attachment && (
              <div style={{ marginTop: spacing.sm, padding: spacing.md, background: colors.light, borderRadius: borderRadius.md }}>
                <p><strong>Submission Title:</strong> {m.submission.title}</p>
                <p><strong>Description:</strong> {m.submission.description}</p>
                {m.submission.link && <p><strong>Link:</strong> <a href={m.submission.link} target="_blank" rel="noreferrer">{m.submission.link}</a></p>}
                <p><strong>Attachment:</strong> {m.submission.fileName}</p>
                <ButtonPrimary onClick={() => {
                  const win = window.open();
                  win.document.write(`<iframe src="${m.submission.attachment}" width="100%" height="100%" style="border:none;"></iframe>`);
                }}>View Attachment</ButtonPrimary>
              </div>
            )}
          </Card>
        ))}
      </div>

      <h3 style={{ marginTop: spacing.xl }}>Total: {formatRupiah(String(totalPayment))}</h3>

      {!isAdmin && isClient && !contractStarted && !isDone && (
        <ButtonPrimary onClick={startContract} disabled={contractStarted || !canLockFunds} style={{ marginTop: spacing.md }}>
          Start Contract / Lock Funds
        </ButtonPrimary>
      )}

      {contractStarted && !isDone && (
        <h3 style={{ color: colors.success, marginTop: spacing.md }}>💰 Escrow Locked: {formatRupiah(String(escrow))}</h3>
      )}

      {isDone && (
        <h3 style={{ color: colors.success, marginTop: spacing.md }}>✅ Kontrak Selesai! Semua milestone telah dibayar.</h3>
      )}

      {/* Modal Submit Work */}
      {showSubmitForm && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h2>Submit Work</h2>
            <Input placeholder="Work title" value={submitTitle} onChange={(e) => setSubmitTitle(e.target.value)} />
            <Textarea placeholder="Work description" value={submitDesc} onChange={(e) => setSubmitDesc(e.target.value)} style={{ height: '80px' }} />
            <input type="file" onChange={handleAttachmentChange} style={{ marginBottom: spacing.md }} />
            {submitFileName && <p>📎 {submitFileName}</p>}
            <Input placeholder="Link (optional)" value={submitLink} onChange={(e) => setSubmitLink(e.target.value)} />
            <div style={{ display: 'flex', gap: spacing.sm }}>
              <ButtonPrimary onClick={submitWork}>Submit</ButtonPrimary>
              <ButtonSecondary onClick={() => { setShowSubmitForm(false); setSubmitMilestoneId(null); setSubmitAttachment(null); setSubmitFileName(""); }}>Cancel</ButtonSecondary>
            </div>
          </div>
        </div>
      )}

      {/* Modal Revision */}
      {showRevisionForm && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h2>Request Revision</h2>
            <Textarea placeholder="Deskripsi revisi (wajib)" value={revisionDesc} onChange={(e) => setRevisionDesc(e.target.value)} style={{ height: '100px' }} />
            <div style={{ display: 'flex', gap: spacing.sm }}>
              <ButtonPrimary onClick={requestRevision}>Kirim Revisi</ButtonPrimary>
              <ButtonSecondary onClick={() => { setShowRevisionForm(false); setRevisionMilestoneId(null); setRevisionDesc(""); }}>Cancel</ButtonSecondary>
            </div>
          </div>
        </div>
      )}

      {/* Modal Report */}
      {showReportForm && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h2>🚨 Lapor Admin</h2>
            <p>Jelaskan masalah pada milestone ini:</p>
            <Textarea placeholder="Deskripsi laporan (wajib)" value={reportDesc} onChange={(e) => setReportDesc(e.target.value)} style={{ height: '100px' }} />
            <div style={{ display: 'flex', gap: spacing.sm }}>
              <ButtonDanger onClick={submitReport}>Kirim Laporan</ButtonDanger>
              <ButtonSecondary onClick={() => { setShowReportForm(false); setReportMilestoneId(null); setReportDesc(""); }}>Cancel</ButtonSecondary>
            </div>
          </div>
        </div>
      )}

      {/* Modal Appeal */}
      {showAppealForm && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h2>📝 Banding Laporan</h2>
            <p>Jelaskan alasan banding Anda:</p>
            <Textarea placeholder="Deskripsi banding (wajib)" value={appealDesc} onChange={(e) => setAppealDesc(e.target.value)} style={{ height: '100px' }} />
            <div style={{ display: 'flex', gap: spacing.sm }}>
              <ButtonPrimary onClick={submitAppeal}>Kirim Banding</ButtonPrimary>
              <ButtonSecondary onClick={() => { setShowAppealForm(false); setAppealMilestoneId(null); setAppealDesc(""); }}>Cancel</ButtonSecondary>
            </div>
          </div>
        </div>
      )}
    </section>
    </main>
  );
}

export default Agreement;
