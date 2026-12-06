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

export default function Settings() {
  const [activeSection, setActiveSection] = useState("account");

  const sections = {
    account: <Account />,
    security: <PrivacySecurity />,
    notifications: <Notifications />,
    learning: <LearningPreferences />,
    goals: <LearningTarget />,
    privacy: <PrivacyData />,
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
