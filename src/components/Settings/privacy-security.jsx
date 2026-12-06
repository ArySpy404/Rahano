import {
  Check,
  CircleAlert,
  EllipsisVertical,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Monitor,
  ShieldCheck,
  Smartphone,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import "../../css/Settings/privacy-security.css";

const fields = [
  { key: "current", label: "رمز عبور فعلی", placeholder: "رمز عبور فعلی" },
  { key: "next", label: "رمز عبور جدید", placeholder: "رمز عبور جدید" },
  {
    key: "confirm",
    label: "تکرار رمز عبور جدید",
    placeholder: "تکرار رمز عبور جدید",
  },
];

function StatusBadge({ ok, okText, offText }) {
  return (
    <span className={`s-s-check ${ok ? "" : "off"}`}>
      {ok ? <Check /> : <CircleAlert />}
      {ok ? okText : offText}
    </span>
  );
}

export default function PrivacySecurity() {
  const [sessions, setSessions] = useState([]);
  const [security, setSecurity] = useState(null);
  const [loadingSecurity, setLoadingSecurity] = useState(true);
  const [securityError, setSecurityError] = useState("");

  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: "",
  });

  const [show, setShow] = useState({
    current: false,
    next: false,
    confirm: false,
  });

  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  useEffect(() => {
    async function fetchData() {
      try {
        const [meRes, sessionsRes] = await Promise.all([
          fetch("http://localhost:3001/api/me", {
            method: "GET",
            credentials: "include",
          }),
          fetch("http://localhost:3001/api/sessions", {
            method: "GET",
            credentials: "include",
          }),
        ]);

        if (!meRes.ok) {
          throw new Error("دریافت اطلاعات امنیتی ناموفق بود.");
        }

        const meData = await meRes.json();

        setSecurity(meData.security);

        if (sessionsRes.ok) {
          const sessionsData = await sessionsRes.json();
          setSessions(sessionsData.sessions || []);
        }
      } catch (err) {
        console.error(err);
        setSecurityError(err.message);
      } finally {
        setLoadingSecurity(false);
      }
    }

    fetchData();
  }, []);

  function handleChange(key, value) {
    setPasswords((prev) => ({ ...prev, [key]: value }));
    setPasswordError("");
    setPasswordSuccess("");
  }

  function toggleShow(key) {
    setShow((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  async function handleChangePassword() {
    setPasswordError("");
    setPasswordSuccess("");

    if (!passwords.current || !passwords.next || !passwords.confirm) {
      return setPasswordError("تمام فیلدها را پر کن.");
    }

    if (passwords.next.length < 8) {
      return setPasswordError("رمز جدید باید حداقل ۸ کاراکتر باشد.");
    }

    if (passwords.next !== passwords.confirm) {
      return setPasswordError("رمز جدید و تکرار آن یکسان نیستند.");
    }

    try {
      setPasswordLoading(true);

      const res = await fetch("http://localhost:3001/api/change-password", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          currentPassword: passwords.current,
          newPassword: passwords.next,
          repeatPassword: passwords.confirm,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "تغییر رمز عبور ناموفق بود.");
      }

      setPasswordSuccess("رمز عبور با موفقیت تغییر کرد.");

      setPasswords({
        current: "",
        next: "",
        confirm: "",
      });
    } catch (err) {
      console.error(err);
      setPasswordError(err.message);
    } finally {
      setPasswordLoading(false);
    }
  }

  return (
    <div className="privacy-security">
      <div className="security-status">
        <div className="s-stitle">
          <ShieldCheck />
          <h2>وضعیت امنیت حساب</h2>
        </div>

        {loadingSecurity ? (
          <p>در حال دریافت اطلاعات امنیتی...</p>
        ) : securityError || !security ? (
          <p>{securityError || "اطلاعات امنیتی در دسترس نیست."}</p>
        ) : (
          <div className="s-s-sctions">
            <div className="s-s-section">
              <div className="s-s-name">
                <LockKeyhole />
                <p>رمز عبور</p>
              </div>
              <div className="s-s-status">
                <StatusBadge
                  ok={security.password}
                  okText="تنظیم شده"
                  offText="تنظیم نشده"
                />
              </div>
            </div>

            <div className="s-s-section">
              <div className="s-s-name">
                <Mail />
                <p>ایمیل حساب</p>
              </div>
              <div className="s-s-status">
                <StatusBadge
                  ok={security.email}
                  okText="تأیید شده"
                  offText="تأیید نشده"
                />
              </div>
            </div>

            <div className="s-s-section">
              <div className="s-s-name">
                <Smartphone />
                <p>تأیید دو مرحله‌ای</p>
              </div>
              <div className="s-s-status">
                <StatusBadge
                  ok={security.twoFactor}
                  okText="فعال"
                  offText="غیرفعال"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="s-s-sessions">
        <div className="s-s-session-name">
          <Monitor />
          <h2>نشست‌های فعال</h2>
          <p>دستگاه‌هایی که با آن‌ها وارد رهانو شدی.</p>
        </div>

        <div className="s-s-session-list">
          {sessions.map((session) => (
            <div className="s-s-session-item" key={session.id}>
              <Monitor className="s-s-session-icon" />
              <div className="s-s-session-info">
                <strong>
                  {session.device} · {session.browser}
                </strong>
                <span>
                  {session.isCurrent
                    ? "این دستگاه · نشست فعلی"
                    : session.lastActive}
                </span>
              </div>
              {session.isCurrent && <StatusBadge ok okText="فعلی" />}
              <button
                className="s-s-session-menu"
                type="button"
                aria-label="گزینه‌ها"
              >
                <EllipsisVertical />
              </button>
            </div>
          ))}
        </div>

        <button className="s-s-logout-all" type="button">
          <Trash2 />
          خروج از همه دستگاه‌ها
        </button>
      </div>

      <div className="security-password">
        <div className="s-p title">
          <LockKeyhole />
          <h2>تغییر رمز عبور</h2>
          <p>رمز عبور حسابت رو به‌روزرسانی کن.</p>
          <StatusBadge ok okText="فعال" />
        </div>

        {fields.map((field) => (
          <div className="password-box" key={field.key}>
            <p>{field.label}</p>
            <div className="password-input">
              <input
                type={show[field.key] ? "text" : "password"}
                placeholder={field.placeholder}
                value={passwords[field.key]}
                onChange={(e) => handleChange(field.key, e.target.value)}
              />
              <button
                type="button"
                onClick={() => toggleShow(field.key)}
                aria-label="نمایش رمز"
              >
                {show[field.key] ? <Eye /> : <EyeOff />}
              </button>
            </div>
          </div>
        ))}

        {passwordError && <p className="password-error">{passwordError}</p>}

        {passwordSuccess && (
          <p className="password-success">{passwordSuccess}</p>
        )}

        <button
          className="save-password"
          type="button"
          onClick={handleChangePassword}
          disabled={passwordLoading}
        >
          <LockKeyhole />
          <p>
            {passwordLoading ? "در حال تغییر رمز..." : "ذخیره رمز عبور جدید"}
          </p>
        </button>
      </div>
    </div>
  );
}
