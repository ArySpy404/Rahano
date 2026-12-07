import { useEffect, useState } from "react";
import "../../css/Settings/privacy-data.css";
import {
  ShieldCheck,
  FileDown,
  History,
  Trash2,
  AlertTriangle,
  X,
  LockKeyhole,
} from "lucide-react";

export default function PrivacyData({
  onRequestData,
  onClearLearningHistory,
  onDeleteAccount,
}) {
  const [confirmAction, setConfirmAction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [privacyData, setPrivacyData] = useState(null);
  useEffect(() => {
    async function fetchPrivacyData() {
      try {
        const response = await fetch("http://localhost:3001/api/privacy-data", {
          method: "GET",
          credentials: "include",
        });

        if (response.ok) {
          const result = await response.json();
          setPrivacyData(result);
        } else {
          console.log(response.status);
          setError("دریافت اطلاعات ناموفق بود!");
        }
      } catch (err) {
        console.error(err);
        setError("ارتباط با سرور برقرار نشد!");
      }
    }

    fetchPrivacyData();
  }, []);

  async function handleExportData() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "http://localhost:3001/api/privacy-data/export",
        {
          method: "GET",
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error("دریافت اطلاعات ناموفق بود");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = "rahano-user-data.json";
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);
    } catch (err) {
      console.error(err);
      setError(err.message || "ارتباط با سرور برقرار نشد");
    } finally {
      setLoading(false);
    }
  }

  const actions = {
    history: {
      title: "پاک‌سازی تاریخچه یادگیری",
      description:
        "آیا مطمئنی که می‌خواهی تاریخچه فعالیت‌ها و پیشرفت‌های یادگیری خودت را پاک کنی؟ این عملیات قابل بازگشت نیست.",
      button: "پاک‌سازی تاریخچه",
      handler: onClearLearningHistory,
    },
    delete: {
      title: "حذف حساب کاربری",
      description:
        "با حذف حساب، اطلاعات مرتبط با حساب کاربری‌ات به‌صورت دائمی حذف خواهند شد. این عملیات قابل بازگشت نیست.",
      button: "حذف دائمی حساب",
      handler: onDeleteAccount,
    },
  };

  const handleConfirm = async () => {
    if (!confirmAction?.handler || loading) return;

    try {
      setLoading(true);
      setError("");

      await confirmAction.handler();

      setConfirmAction(null);
    } catch (err) {
      setError(err.message || "عملیات با خطا مواجه شد.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="privacy-data" dir="rtl">
      <div className="privacy-header">
        <div className="privacy-header-icon">
          <ShieldCheck size={25} />
        </div>

        <div>
          <h2>حریم خصوصی و داده‌ها</h2>
          <p>مدیریت اطلاعات شخصی و کنترل داده‌های شما در رهانو</p>
        </div>
      </div>

      <div className="privacy-cards">
        <section className="privacy-card">
          <div className="privacy-card-content">
            <div className="privacy-card-heading">
              <span className="privacy-icon purple">
                <FileDown size={23} />
              </span>

              <h3>اطلاعات حساب شما</h3>
            </div>

            <p>
              می‌توانید اطلاعات ذخیره‌شده حساب خود را مشاهده کنید و در صورت نیاز
              نسخه‌ای از آن‌ها را دریافت کنید.
            </p>

            <button
              className="privacy-button primary"
              onClick={handleExportData}
              disabled={loading}
              type="button"
            >
              <FileDown size={17} />
              دریافت اطلاعات حساب
            </button>
          </div>
        </section>

        <section className="privacy-card">
          <div className="privacy-card-content">
            <div className="privacy-card-heading">
              <span className="privacy-icon purple">
                <History size={23} />
              </span>

              <h3>تاریخچه یادگیری</h3>
            </div>

            <p>
              در صورت تمایل می‌توانید تاریخچه فعالیت‌ها و پیشرفت‌های یادگیری خود
              را پاک کنید.
            </p>

            <button
              className="privacy-button danger"
              onClick={() => {
                setError("");
                setConfirmAction(actions.history);
              }}
              disabled={!onClearLearningHistory || loading}
              type="button"
            >
              <Trash2 size={17} />
              پاک‌سازی تاریخچه
            </button>
          </div>
        </section>

        <section className="privacy-card delete-card">
          <div className="privacy-card-content">
            <div className="privacy-card-heading">
              <span className="privacy-icon red">
                <AlertTriangle size={23} />
              </span>

              <h3>حذف حساب کاربری</h3>
            </div>

            <p>
              در صورت تمایل، می‌توانید حساب کاربری خود را به‌صورت دائمی حذف
              کنید. این عمل قابل بازگشت نیست.
            </p>

            <button
              className="privacy-button danger"
              onClick={() => {
                setError("");
                setConfirmAction(actions.delete);
              }}
              disabled={!onDeleteAccount || loading}
              type="button"
            >
              <Trash2 size={17} />
              حذف حساب
            </button>
          </div>
        </section>
      </div>

      {confirmAction && (
        <div
          className="privacy-modal-overlay"
          onClick={() => !loading && setConfirmAction(null)}
        >
          <div
            className="privacy-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="privacy-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="privacy-modal-close"
              onClick={() => setConfirmAction(null)}
              type="button"
              aria-label="بستن"
              disabled={loading}
            >
              <X size={19} />
            </button>

            <div className="privacy-modal-icon">
              <LockKeyhole size={27} />
            </div>

            <h3 id="privacy-modal-title">{confirmAction.title}</h3>

            <p>{confirmAction.description}</p>

            {error && <p role="alert">{error}</p>}

            <div className="privacy-modal-actions">
              <button
                className="privacy-modal-cancel"
                onClick={() => setConfirmAction(null)}
                type="button"
                disabled={loading}
              >
                انصراف
              </button>

              <button
                className="privacy-modal-confirm"
                onClick={handleConfirm}
                type="button"
                disabled={loading}
              >
                {loading ? "در حال انجام..." : confirmAction.button}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
