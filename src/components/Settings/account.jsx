import { useEffect, useRef, useState } from "react";
import { Camera01FreeIcons } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  CalendarDays,
  Mail,
  UserRound,
  FileText,
  X,
  Check,
} from "lucide-react";

import DefaultBanner from "../../svg/rahano-default-avatar.svg";

import "../../css/Settings/account-settings.css";

const API_URL = "http://localhost:3001";

export default function Account({ user, onUserUpdate }) {
  const [accountUser, setAccountUser] = useState(user || null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    bio: "",
  });

  const [savedImg, setSavedImg] = useState(null);
  const [uploadedImg, setUploadedImg] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const profileInputRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    const getUserData = async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/me`, {
          method: "GET",
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "دریافت اطلاعات حساب ناموفق بود.");
        }

        const currentUser = data.user || data;

        if (!isMounted) return;

        const profileImage =
          currentUser.profileImg || currentUser.profileImage || null;

        setAccountUser(currentUser);
        setSavedImg(profileImage);

        setFormData({
          name: currentUser.name || "",
          email: currentUser.email || "",
          bio: currentUser.bio || "",
        });

        onUserUpdate?.({
          ...currentUser,
          profileImg: profileImage,
          profileImage,
        });
      } catch (err) {
        if (isMounted) {
          setAccountUser(null);
          setSavedImg(null);
          setFormData({
            name: "",
            email: "",
            bio: "",
          });
          onUserUpdate?.(null);
        }

        setError(err.message || "خطا در دریافت اطلاعات حساب");
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    getUserData();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!uploadedImg) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(uploadedImg);

    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [uploadedImg]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleProfileImg = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setSuccess("");

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("فرمت عکس باید JPG، PNG یا WEBP باشد.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("حجم عکس نباید بیشتر از ۵ مگابایت باشد.");
      event.target.value = "";
      return;
    }

    setUploadedImg(file);
    event.target.value = "";
  };

  const handleCancelUpload = () => {
    setUploadedImg(null);
    setError("");
    setSuccess("");
  };

  const handleUpload = async () => {
    if (!uploadedImg || isUploading) return;

    setIsUploading(true);
    setError("");
    setSuccess("");

    const uploadData = new FormData();

    uploadData.append("profileImg", uploadedImg);

    try {
      const response = await fetch(`${API_URL}/api/profiles/upload`, {
        method: "POST",
        credentials: "include",
        body: uploadData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error === "File Too Large"
            ? "حجم عکس بیشتر از حد مجاز است."
            : data.error === "Invalid File Format"
              ? "فرمت عکس معتبر نیست."
              : data.error === "Unauthorized"
                ? "برای انجام این کار باید وارد حساب کاربری شوی."
                : data.error || "آپلود عکس با خطا مواجه شد.",
        );
      }

      const imagePath = data.profileImg || data.profileImage;

      if (!imagePath) {
        throw new Error("آدرس عکس از سرور دریافت نشد.");
      }

      setSavedImg(imagePath);
      setUploadedImg(null);

      const updatedUser = {
        ...accountUser,
        profileImg: imagePath,
        profileImage: imagePath,
      };

      setAccountUser(updatedUser);
      onUserUpdate?.(updatedUser);

      setSuccess("تصویر پروفایل با موفقیت تغییر کرد.");
    } catch (err) {
      console.error("Profile image upload error:", err);
      setError(err.message || "خطایی در آپلود عکس رخ داد.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (isSaving) return;

    setIsSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/api/me`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          bio: formData.bio,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error === "Unauthorized"
            ? "برای ذخیره تغییرات باید وارد حساب کاربری شوی."
            : data.error === "Name must be between 2 and 50 characters"
              ? "نام باید بین ۲ تا ۵۰ کاراکتر باشد."
              : data.error === "Bio cannot exceed 300 characters"
                ? "بیو نمی‌تواند بیشتر از ۳۰۰ کاراکتر باشد."
                : data.error || "ذخیره اطلاعات ناموفق بود.",
        );
      }

      const updatedUser = {
        ...accountUser,
        ...data.user,
        profileImg:
          data.user.profileImage || accountUser?.profileImg || savedImg,
        profileImage:
          data.user.profileImage || accountUser?.profileImage || savedImg,
      };

      setAccountUser(updatedUser);

      setFormData({
        name: updatedUser.name || "",
        email: updatedUser.email || "",
        bio: updatedUser.bio || "",
      });

      onUserUpdate?.(updatedUser);

      setSuccess("اطلاعات حساب با موفقیت ذخیره شد.");
    } catch (err) {
      console.error("Save account error:", err);
      setError(err.message || "ذخیره اطلاعات با خطا مواجه شد.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: accountUser?.name || "",
      email: accountUser?.email || "",
      bio: accountUser?.bio || "",
    });

    setError("");
    setSuccess("");
  };

  const profileImageUrl = savedImg
    ? savedImg.startsWith("http")
      ? savedImg
      : `${API_URL}${savedImg.startsWith("/") ? "" : "/"}${savedImg}`
    : DefaultBanner;

  const createdAt = accountUser?.createdAt
    ? new Intl.DateTimeFormat("fa-IR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(new Date(accountUser.createdAt))
    : "نامشخص";

  if (isLoading) {
    return (
      <div className="account">
        <p>در حال دریافت اطلاعات حساب...</p>
      </div>
    );
  }

  return (
    <div className="account">
      <header className="account-header">
        <div>
          <h1>اطلاعات حساب کاربری</h1>
          <p>اطلاعات شخصی و مشخصات حساب خود را مدیریت کن.</p>
        </div>
      </header>

      <form className="account-form" onSubmit={handleSave}>
        <section className="account-section">
          <div className="account-section-heading">
            <h2>تصویر پروفایل</h2>
            <p>تصویر حساب کاربری خود را شخصی‌سازی کن.</p>
          </div>

          <div className="account-profile">
            <div className="account-avatar">
              <img src={previewUrl || profileImageUrl} alt="تصویر پروفایل" />

              <input
                ref={profileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleProfileImg}
                hidden
              />

              {!uploadedImg ? (
                <button
                  type="button"
                  className="account-avatar-edit"
                  onClick={() => profileInputRef.current?.click()}
                  disabled={isUploading}
                  aria-label="تغییر تصویر پروفایل"
                >
                  <HugeiconsIcon icon={Camera01FreeIcons} size={19} />
                </button>
              ) : (
                <div className="account-profile-upload-actions">
                  <button
                    type="button"
                    onClick={handleCancelUpload}
                    disabled={isUploading}
                    aria-label="لغو تغییر تصویر"
                    title="لغو"
                  >
                    <X size={19} />
                  </button>

                  <button
                    type="button"
                    onClick={handleUpload}
                    disabled={isUploading}
                    aria-label="ذخیره تصویر"
                    title="ذخیره"
                  >
                    {isUploading ? (
                      <span className="account-upload-spinner" />
                    ) : (
                      <Check size={19} />
                    )}
                  </button>
                </div>
              )}
            </div>

            <div className="account-avatar-details">
              <strong>تصویر حساب تو</strong>
              <span>JPG، PNG یا WEBP</span>
              <span>حداکثر حجم مجاز ۵ مگابایت</span>
              {uploadedImg && (
                <span className="account-pending-text">
                  تصویر جدید آماده ذخیره است.
                </span>
              )}
            </div>
          </div>

          {error && (
            <p className="account-error" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p className="account-success" role="status">
              {success}
            </p>
          )}
        </section>

        <section className="account-section">
          <div className="account-section-heading">
            <h2>اطلاعات شخصی</h2>
            <p>مشخصات خود را به‌روز نگه دار.</p>
          </div>

          <div className="account-fields">
            <div className="account-field">
              <label htmlFor="account-name">نام کامل</label>

              <div className="account-input-wrapper">
                <UserRound size={19} />

                <input
                  id="account-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="نام و نام خانوادگی"
                  minLength={2}
                  maxLength={50}
                  required
                />
              </div>
            </div>

            <div className="account-field">
              <label htmlFor="account-email">آدرس ایمیل</label>

              <div className="account-input-wrapper">
                <Mail size={19} />

                <input
                  id="account-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  readOnly
                  placeholder="example@email.com"
                />
              </div>

              <span className="account-field-hint">
                ایمیل حساب در نسخه فعلی قابل تغییر نیست.
              </span>
            </div>

            <div className="account-field account-field-full">
              <label htmlFor="account-bio">
                درباره من
                <span className="un-required"> (اختیاری)</span>
              </label>

              <div className="account-textarea-wrapper">
                <FileText size={19} />

                <textarea
                  id="account-bio"
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  placeholder="کمی درباره خودت و علایقت بنویس..."
                  maxLength={300}
                  rows={4}
                />
              </div>

              <span className="account-character-count">
                {formData.bio.length.toLocaleString("fa-IR")} از ۳۰۰ کاراکتر
              </span>
            </div>
          </div>
        </section>

        <section className="account-section">
          <div className="account-section-heading">
            <h2>مشخصات حساب</h2>
            <p>اطلاعات عضویت تو در رهانو</p>
          </div>

          <div className="account-meta">
            <div className="account-meta-item">
              <div className="account-meta-icon">
                <CalendarDays size={20} />
              </div>

              <div>
                <span>تاریخ ایجاد حساب</span>
                <strong>{createdAt}</strong>
              </div>
            </div>

            <div className="account-meta-item">
              <div className="account-meta-icon account-meta-success">
                <UserRound size={20} />
              </div>

              <div>
                <span>وضعیت حساب</span>
                <strong className="account-active">فعال</strong>
              </div>
            </div>
          </div>
        </section>

        <div className="account-actions">
          <button
            type="button"
            className="account-cancel-button"
            onClick={handleCancel}
            disabled={isSaving}
          >
            لغو تغییرات
          </button>

          <button
            type="submit"
            className="account-save-button"
            disabled={isSaving}
          >
            {isSaving ? "در حال ذخیره..." : "ذخیره تغییرات"}
          </button>
        </div>
      </form>
    </div>
  );
}
