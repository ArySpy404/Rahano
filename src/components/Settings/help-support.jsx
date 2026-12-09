import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  HeadphonesIcon,
  Send,
  Settings,
  ShieldCheck,
  Trophy,
  Zap,
} from "lucide-react";
import Navbar from "../Dashboard/Navbar";
import { Link } from "react-router-dom";
import "../../css/Settings/help-support.css";
import { useRef, useState } from "react";

const faqs = [
  {
    id: 1,
    question: "چطور رمز عبورم رو تغییر بدم؟",
    answer:
      "از بخش امنیت در تنظیمات حساب کاربری می‌تونی رمز عبورت رو تغییر بدی.",
  },
  {
    id: 2,
    question: "آیا می‌تونم چند هدف همزمان داشته باشم؟",
    answer:
      "در حال حاضر هر کاربر یک مسیر یادگیری فعال داره و می‌تونه روی پیشرفت همون مسیر تمرکز کنه.",
  },
  {
    id: 3,
    question: "چطور اعلان‌ها رو مدیریت کنم؟",
    answer:
      "از بخش اعلان‌ها در تنظیمات می‌تونی وضعیت و ترجیحات اعلان‌هات رو مدیریت کنی.",
  },
  {
    id: 4,
    question: "چطور از داده‌هام خروجی بگیرم؟",
    answer:
      "از بخش حریم خصوصی و داده‌ها در تنظیمات می‌تونی درخواست دریافت اطلاعاتت رو ثبت کنی.",
  },
  {
    id: 5,
    question: "چطور می‌تونم مسیر یادگیریم رو تغییر بدم؟",
    answer:
      "از بخش اهداف و یادگیری در تنظیمات می‌تونی مسیر یادگیری فعلیت رو بررسی و تغییر بدی.",
  },
];

const quickGuides = [
  {
    id: 1,
    title: "شروع یادگیری",
    description: "چطور مسیر یادگیری‌رو شروع کنم؟",
    icon: BookOpen,
    path: "/onboarding",
  },
  {
    id: 2,
    title: "تنظیمات حساب",
    description: "چطور تنظیماتم رو تغییر بدم؟",
    icon: Settings,
    section: "account",
  },
  {
    id: 3,
    title: "اهداف و پیشرفت",
    description: "چطور به اهدافم برسم؟",
    icon: Trophy,
    section: "goals",
  },
  {
    id: 4,
    title: "امنیت و حریم خصوصی",
    description: "اطلاعات من چطور محافظت میشه؟",
    icon: ShieldCheck,
    section: "privacy",
  },
];

export default function HelpSupport() {
  const [activeQuestion, setActiveQuestion] = useState(null);
  const textareaRef = useRef(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleInput = (e) => {
    e.target.style.height = "auto";
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

  const handleToggle = (id) => {
    setActiveQuestion((prev) => (prev === id ? null : id));
  };

  const handleMessage = async () => {
    if (!message.trim() || loading) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("http://localhost:3001/api/support", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          message: message.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "ارسال پیام ناموفق بود");
      }

      setMessage("");
      setSuccess(data.message || "پیام شما با موفقیت ثبت شد");

      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    } catch (err) {
      setError(err.message || "خطا در ارتباط با سرور");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="help-support">
      <Navbar />

      <div className="h-s-header">
        <h1>راهنما و پشتیبانی</h1>
        <p>هر سوالی داری، اینجا پیدا می‌کنی!</p>
        <img src="" alt="support-banner" />
      </div>

      <div className="h-s-main">
        <div className="fast-guide">
          <div className="f-g-title">
            <Zap />
            <p>راهنمای سریع</p>
          </div>

          <div className="f-g-items">
            {quickGuides.map((guide) => {
              const Icon = guide.icon;

              return (
                <Link
                  key={guide.id}
                  to={guide.section ? "/settings" : guide.path}
                  state={guide.section ? { section: guide.section } : undefined}
                  className="f-g-item"
                >
                  <span className="f-g-i-icon">
                    <Icon />
                  </span>

                  <p className="f-g-i-title">{guide.title}</p>

                  <p className="f-g-i-description">{guide.description}</p>

                  <ChevronLeft />
                </Link>
              );
            })}
          </div>
        </div>

        <div className="frequentlyAskedQuestions">
          {faqs.map((faq) => {
            const isOpen = activeQuestion === faq.id;

            return (
              <div key={faq.id}>
                <button
                  type="button"
                  className={`frequentlyAskedQuestion ${isOpen ? "active" : ""}`}
                  onClick={() => handleToggle(faq.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${faq.id}`}
                >
                  <p className="f-a-q-text">{faq.question}</p>
                  <ChevronDown className={isOpen ? "active" : ""} />
                </button>

                {isOpen && (
                  <p id={`faq-answer-${faq.id}`} className="f-a-q-answer">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="contact-support">
          <div className="c-s-title">
            <span>
              <HeadphonesIcon />
            </span>

            <p className="c-s-t-text">هنوز مشکلی داری؟</p>
          </div>

          <p>تیم پشتیبانی رهانو در کنارت هست.</p>

          <textarea
            ref={textareaRef}
            className="c-s-input"
            placeholder="پیام شما..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onInput={handleInput}
            rows={4}
          />

          {error && <p className="c-s-error">{error}</p>}
          {success && <p className="c-s-success">{success}</p>}

          <button
            type="button"
            className="c-s-send"
            onClick={handleMessage}
            disabled={loading || !message.trim()}
          >
            <Send />
            <p>{loading ? "در حال ارسال..." : "ارسال پیام"}</p>
          </button>
        </div>
      </div>
    </div>
  );
}
