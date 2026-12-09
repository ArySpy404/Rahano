import { useState } from "react";
import SettingsSideBar from "./settings-sidebar";
import Navbar from "../Dashboard/Navbar";

import Account from "./account";
import Sidebar from "../Dashboard/sideBar";
import "../../css/Settings/setting.css";
import PrivacySecurity from "./privacy-security";
import Notifications from "./Notifications";
import LearningPreferences from "./Learning-preferences";
import LearningTarget from "./Learning-Target";
import PrivacyData from "./privacy-data";
import { useNavigate } from "react-router-dom";
import HelpSupport from "./help-support";
import About from "./about";

export default function Settings() {
  const [activeSection, setActiveSection] = useState("account");
  const navigate = useNavigate();

  async function handleClearLearningHistory() {
    const response = await fetch(
      "http://localhost:3001/api/privacy-data/history",
      {
        method: "DELETE",
        credentials: "include",
      },
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "پاک‌سازی تاریخچه ناموفق بود");
    }

    return result;
  }

  async function handleDeleteAccount() {
    try {
      const response = await fetch(
        "http://localhost:3001/api/privacy-data/account",
        {
          method: "DELETE",
          credentials: "include",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (err) {
      console.error(err);
      throw err;
    }
  }
  const sections = {
    account: <Account />,
    security: <PrivacySecurity />,
    notifications: <Notifications />,
    learning: <LearningPreferences />,
    goals: <LearningTarget />,
    privacy: (
      <PrivacyData
        onClearLearningHistory={handleClearLearningHistory}
        onDeleteAccount={handleDeleteAccount}
      />
    ),
    about: <About />,
  };

  return (
    <div className="settings">
      <Navbar />
      <Sidebar />

      <div className="settings-container">
        <SettingsSideBar
          activeSection={activeSection}
          setActiveSection={setActiveSection}
        />

        <main className="settings-content">{sections[activeSection]}</main>
      </div>
    </div>
  );
}
