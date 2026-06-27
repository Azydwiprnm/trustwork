import { useState, useEffect, useRef } from "react";
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { createStyles, spacing, borderRadius } from "../styles/theme";

function Chat({
  contractId,
  clientWallet,
  freelancerWallet,
  currentWallet,
  jobTitle,
  isAdminChat,
  adminViewUser,
  theme,
}) {
  const styles = createStyles(theme);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  let roomId;
  if (isAdminChat) {
    roomId = adminViewUser ? `admin_${adminViewUser}` : `admin_${currentWallet}`;
  } else {
    roomId = `chat_${contractId}_${[clientWallet, freelancerWallet].sort().join("_")}`;
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (!roomId) return;
    const messagesRef = collection(db, "chats", roomId, "messages");
    const q = query(messagesRef, orderBy("timestamp", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = [];
      snapshot.forEach((doc) => {
        msgs.push({ id: doc.id, ...doc.data() });
      });
      setMessages(msgs);
      setLoading(false);
      setTimeout(scrollToBottom, 100);
    });
    return () => unsubscribe();
  }, [roomId]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    try {
      const messagesRef = collection(db, "chats", roomId, "messages");
      await addDoc(messagesRef, {
        text: newMessage.trim(),
        sender: currentWallet,
        timestamp: serverTimestamp(),
        senderRole: currentWallet === "0xAdminXYZ789" ? "admin" :
          currentWallet === clientWallet ? "client" :
          currentWallet === freelancerWallet ? "freelancer" : "user",
      });
      setNewMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
      alert("Gagal mengirim pesan. Coba lagi.");
    }
  };

  if (loading) {
    return <div style={styles.empty}>Memuat pesan...</div>;
  }

  let chatLabel = jobTitle || "Chat";
  if (isAdminChat && adminViewUser) {
    chatLabel = `Admin support · ${adminViewUser.slice(0, 6)}...${adminViewUser.slice(-4)}`;
  } else if (isAdminChat && !adminViewUser) {
    chatLabel = "Admin Support";
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: 520,
        border: `1px solid ${theme.border}`,
        borderRadius: borderRadius.md,
        overflow: "hidden",
        background: theme.surface,
      }}
    >
      <div style={{ padding: `${spacing.md} ${spacing.lg}`, borderBottom: `1px solid ${theme.border}` }}>
        <strong>{chatLabel}</strong>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: spacing.lg, background: theme.background }}>
        {messages.length === 0 ? (
          <div style={styles.empty}>Belum ada pesan. Mulai percakapan dengan konteks yang jelas.</div>
        ) : (
          messages.map((msg) => {
            const isOwn = msg.sender === currentWallet;
            const senderLabel = msg.senderRole === "admin" ? "Admin" :
              msg.senderRole === "client" ? "Client" :
              msg.senderRole === "freelancer" ? "Freelancer" : "User";
            return (
              <div key={msg.id} style={{ display: "flex", justifyContent: isOwn ? "flex-end" : "flex-start", marginBottom: spacing.sm }}>
                <div
                  style={{
                    maxWidth: "72%",
                    padding: `${spacing.sm} ${spacing.md}`,
                    borderRadius: borderRadius.md,
                    background: isOwn ? theme.primary : theme.surface,
                    color: isOwn ? (theme.mode === "dark" ? "#08111f" : theme.inverse) : theme.text,
                    border: isOwn ? "none" : `1px solid ${theme.border}`,
                    wordBreak: "break-word",
                  }}
                >
                  <div style={{ fontSize: "0.75rem", opacity: 0.75, marginBottom: 2, fontWeight: 650 }}>
                    {isOwn ? "You" : senderLabel}
                  </div>
                  {msg.text}
                  <div style={{ fontSize: "0.72rem", opacity: 0.7, marginTop: 4 }}>
                    {msg.timestamp?.toDate?.()?.toLocaleTimeString() || "Just now"}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={sendMessage} style={{ display: "flex", gap: spacing.sm, padding: spacing.md, borderTop: `1px solid ${theme.border}` }}>
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Tulis pesan..."
          style={{ ...styles.input, margin: 0 }}
        />
        <button type="submit" style={styles.primaryButton}>Send</button>
      </form>
    </div>
  );
}

export default Chat;