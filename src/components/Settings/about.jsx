import {
  ArrowUpRight,
  BookOpen,
  Laptop,
  LinkIcon,
  Package,
  Rocket,
} from "lucide-react";
import "../../css/Settings/about.css";
import { Link } from "react-router-dom";
import Navbar from "../Dashboard/Navbar";

export default function About() {
  return (
    <div className="s-about-rahano">
      <div className="s-a-r-title">
        <h2>درباره‌رهانو</h2>
        <p>بیشتر با ما و مسیرمون آشنا شو</p>
      </div>

      <div className="s-a-r-banner">
        <div className="name-logo">
          <span className="logo"></span>
          <h2>رهانو</h2>
        </div>
        <p>مسیر با یادگیری، مسیر رشد</p>
        <p>
          رهانو جایی برای شروع‌کردن است؛ جایی که می‌تونی علاقه‌هات رو به مهارت
          تبدیل کنی و قدم‌به‌قدم مسیر رشد خودت رو بسازی.
        </p>

        <span className="current-version">
          <Package />
          <p>نسخه فعلی: 1.0.0</p>
        </span>
        <div className="s-a-r-sections">
          <div className="s-a-r-section">
            <div className="s-a-r-s-content">
              <h4>داستان رهانو</h4>
              <p>
                ما این مسیر رو ساختیم چون باور داریم یادگیری نباید با سردرگمی
                شروع‌بشه
              </p>
            </div>
            <span className="s-a-r-s-c-icon">
              <BookOpen />
            </span>
          </div>
          <div className="s-a-r-section">
            <div className="s-a-r-s-content">
              <h4>هدف ما</h4>
              <p>
                کمک به افراد برای پیدا کردن مسیریادگیری
                <br />و تبدیل هدف‌های مبهم به مسیرهای قابل اجرا.
              </p>
            </div>
            <span className="s-a-r-s-c-icon">
              <Rocket />
            </span>
          </div>
          <div className="s-a-r-section">
            <div className="s-a-r-s-content">
              <h4>اطلاعات محصول</h4>
              <p>
                نسخه برنامه: 1.0.0
                <br />
                وضعیت انتشار: عمومی
              </p>
            </div>
            <span className="s-a-r-s-c-icon">
              <Laptop />
            </span>
          </div>
          <div className="s-a-r-section">
            <div className="s-a-r-s-content">
              <h4>لینک‌های مرتبط</h4>
              <Link to="/" className="s-a-r-s-c-link">
                <ArrowUpRight />
                <span>وب‌سایت رسمی</span>
              </Link>
              <Link to="connection" className="s-a-r-s-c-link">
                <ArrowUpRight />
                <span>ارتباط با ما</span>
              </Link>
            </div>
            <span className="s-a-r-s-c-icon">
              <LinkIcon />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
