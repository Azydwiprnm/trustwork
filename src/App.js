import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Jobs from "./pages/Jobs";
import Freelancers from "./pages/Freelancers";
import Profile from "./pages/Profile";
import JobDetail from "./pages/JobDetail";
import Applicants from "./pages/Applicants";
import Agreement from "./pages/Agreement";
import ChatList from "./pages/ChatList";
import { palettes } from "./styles/theme";

const DUMMY_ACCOUNTS = {
  client: "0xClient123456789",
  freelancer: "0xFreelancerABC",
  admin: "0xAdminXYZ789"
};

const defaultJobs = [];

const cleanApplicationsForStorage = (apps) => {
  return apps.map(app => {
    const { cvFile, ...rest } = app;
    const cleanedMilestones = (rest.milestones || []).map(m => {
      if (m.submission && m.submission.attachment) {
        const { attachment, ...submissionRest } = m.submission;
        return { ...m, submission: submissionRest };
      }
      return m;
    });
    return { ...rest, milestones: cleanedMilestones };
  });
};

function App() {
  const [wallet, setWallet] = useState("");
  const [themeMode, setThemeMode] = useState(() => localStorage.getItem("themeMode") || "light");
  const theme = palettes[themeMode] || palettes.light;
  const [jobs, setJobs] = useState(() => {
    const saved = localStorage.getItem("jobs");
    return saved ? JSON.parse(saved) : defaultJobs;
  });

  const [applications, setApplications] = useState(() => {
    const saved = localStorage.getItem("applications");
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.map(app => ({ ...app, cvFile: null }));
    }
    return [];
  });

  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem("profile");
    return saved ? JSON.parse(saved) : { bio: "", photo: "" };
  });

  useEffect(() => {
    localStorage.setItem("jobs", JSON.stringify(jobs));
  }, [jobs]);

  useEffect(() => {
    const toStore = cleanApplicationsForStorage(applications);
    localStorage.setItem("applications", JSON.stringify(toStore));
  }, [applications]);

  useEffect(() => {
    localStorage.setItem("profile", JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem("themeMode", themeMode);
    document.body.style.backgroundColor = theme.background;
    document.body.style.color = theme.text;
    const root = document.documentElement;
    root.style.setProperty("--tw-primary", theme.primary);
    root.style.setProperty("--tw-primary-hover", theme.primaryHover);
    root.style.setProperty("--tw-secondary", theme.secondary);
    root.style.setProperty("--tw-success", theme.success);
    root.style.setProperty("--tw-danger", theme.danger);
    root.style.setProperty("--tw-warning", theme.warning);
    root.style.setProperty("--tw-info", theme.info);
    root.style.setProperty("--tw-background", theme.background);
    root.style.setProperty("--tw-surface", theme.surface);
    root.style.setProperty("--tw-surface-muted", theme.surfaceMuted);
    root.style.setProperty("--tw-border", theme.border);
    root.style.setProperty("--tw-border-strong", theme.borderStrong);
    root.style.setProperty("--tw-text", theme.text);
    root.style.setProperty("--tw-text-muted", theme.textMuted);
    root.style.setProperty("--tw-text-soft", theme.textSoft);
    root.style.setProperty("--tw-inverse", theme.inverse);
  }, [themeMode, theme]);

  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        alert("Install MetaMask!");
        return;
      }
      const provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      setWallet(address);
    } catch (error) {
      if (error.code === 4001) {
        alert("Koneksi wallet dibatalkan");
      } else {
        alert("Terjadi kesalahan saat menghubungkan wallet");
      }
    }
  };

  const switchToDummy = (role) => {
    if (DUMMY_ACCOUNTS[role]) {
      setWallet(DUMMY_ACCOUNTS[role]);
    }
  };

  const disconnectWallet = () => {
    setWallet("");
  };

  // Cek apakah wallet adalah admin
  const isAdmin = wallet === DUMMY_ACCOUNTS.admin;

  return (
    <BrowserRouter>
      <Navbar
        wallet={wallet}
        connectWallet={connectWallet}
        switchToDummy={switchToDummy}
        disconnectWallet={disconnectWallet}
        isAdmin={isAdmin}
        theme={theme}
        themeMode={themeMode}
        toggleTheme={() => setThemeMode((mode) => (mode === "light" ? "dark" : "light"))}
      />
      <Routes>
        <Route
          path="/"
          element={
            <Dashboard
              jobs={jobs}
              applications={applications}
              wallet={wallet}
              isAdmin={isAdmin}
              theme={theme}
            />
          }
        />
        <Route
          path="/jobs"
          element={
            <Jobs
              jobs={jobs}
              setJobs={setJobs}
              wallet={wallet}
              isAdmin={isAdmin}
              theme={theme}
            />
          }
        />
        <Route
          path="/freelancers"
          element={
            <Freelancers applications={applications} jobs={jobs} wallet={wallet} isAdmin={isAdmin} theme={theme} />
          }
        />
        <Route
          path="/profile"
          element={
            <Profile
              wallet={wallet}
              profile={profile}
              setProfile={setProfile}
              applications={applications}
              isAdmin={isAdmin}
              theme={theme}
            />
          }
        />
        <Route
          path="/jobs/:id"
          element={
            <JobDetail
              jobs={jobs}
              applications={applications}
              setApplications={setApplications}
              wallet={wallet}
              isAdmin={isAdmin}
              theme={theme}
            />
          }
        />
        <Route
          path="/applicants"
          element={
            <Applicants
              jobs={jobs}
              applications={applications}
              setApplications={setApplications}
              wallet={wallet}
              isAdmin={isAdmin}
              theme={theme}
            />
          }
        />
        <Route
          path="/agreement"
          element={
            <Agreement
              applications={applications}
              setApplications={setApplications}
              wallet={wallet}
              isAdmin={isAdmin}
              theme={theme}
            />
          }
        />
        <Route
          path="/chat"
          element={
            <ChatList
              applications={applications}
              wallet={wallet}
              jobs={jobs}
              isAdmin={isAdmin}
              theme={theme}
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
