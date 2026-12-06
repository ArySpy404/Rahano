import {
  UserRound,
  LockKeyhole,
  Bell,
  SlidersHorizontal,
  Target,
  ShieldCheck,
  CircleHelp,
  Info,
} from "lucide-react";

import "../../css/Settings/settings-sidebar.css";

export default function SettingsSideBar({ activeSection, setActiveSection }) {
  const menuItems = [
    { title: "اطلاعات حساب کاربری", id: "account", icon: UserRound },
    { title: "امنیت و رمزعبور", id: "security", icon: LockKeyhole },
    { title: "اعلان‌ها و یادآوری‌ها", id: "notifications", icon: Bell },
    { title: "ترجیحات یادگیری", id: "learning", icon: SlidersHorizontal },
    { title: "اهداف و برنامه‌ریزی", id: "goals", icon: Target },
    { title: "حریم خصوصی و داده‌ها", id: "privacy", icon: ShieldCheck },
    { title: "راهنما و پشتیبانی", id: "support", icon: CircleHelp },
    { title: "درباره رهانو", id: "about", icon: Info },
  ];

  return (
    <aside className="settings-sidebar">
      <div className="s-s-title">
        <h1>تنظیمات</h1>
        <p>مدیریت حساب و تجربه‌کاربری</p>
      </div>

      <nav className="settings-sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSection(item.id)}
              aria-current={isActive ? "page" : undefined}
              className={`settings-sidebar-link ${isActive ? "active" : ""}`}
            >
              <Icon size={20} strokeWidth={2} />
              <span>{item.title}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
