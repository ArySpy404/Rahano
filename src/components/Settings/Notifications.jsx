import { Bell, CalendarDays, Check, CheckCheck, Clock3 } from "lucide-react";
import { useEffect, useState } from "react";
import "../../css/Settings/Notifications.css";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead,
  ).length;

  const readCount = notifications.filter(
    (notification) => notification.isRead,
  ).length;

  const reminderCount = notifications.filter(
    (notification) => notification.type === "reminder",
  ).length;

  const activityCount = notifications.filter(
    (notification) => notification.type === "activity",
  ).length;

  const filteredNotifications = notifications
    .filter((notification) => {
      if (activeFilter === "read") return notification.isRead;
      if (activeFilter === "unread") return !notification.isRead;
      if (activeFilter === "reminder") return notification.type === "reminder";
      if (activeFilter === "activity") return notification.type === "activity";

      return true;
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  useEffect(() => {
    async function fetchNotifications() {
      try {
        const response = await fetch(
          "http://localhost:3001/api/notifications",
          {
            method: "GET",
            credentials: "include",
          },
        );

        if (response.ok) {
          const result = await response.json();
          setNotifications(result.notifications || []);
        } else {
          console.log(response.status);
        }
      } catch (err) {
        console.error(err);
      }
    }

    fetchNotifications();
  }, []);

  function markAllAsRead() {
    setNotifications((prev) =>
      prev.map((notification) => ({
        ...notification,
        isRead: true,
      })),
    );
  }

  function getDateLabel(date) {
    const notificationDate = new Date(date);
    const today = new Date();
    const yesterday = new Date();

    yesterday.setDate(today.getDate() - 1);

    if (notificationDate.toDateString() === today.toDateString()) {
      return "امروز";
    }

    if (notificationDate.toDateString() === yesterday.toDateString()) {
      return "دیروز";
    }

    return notificationDate.toLocaleDateString("fa-IR");
  }

  const groupedNotifications = filteredNotifications.reduce(
    (groups, notification) => {
      const date = getDateLabel(notification.createdAt);

      if (!groups[date]) groups[date] = [];

      groups[date].push(notification);

      return groups;
    },
    {},
  );

  return (
    <div className="Notifications">
      <div className="n-title">
        <div>
          <h2>اعلان‌ها و یادآوری‌ها</h2>
          <p>
            همه اتفاقات و یادآوری‌های مربوط به مسیر یادگیریت، اینجا جمع شده.
          </p>
        </div>

        <div className="unread">
          <span>{unreadCount}</span>
          <p>خوانده‌نشده</p>
        </div>
      </div>

      <div className="notification-stats">
        <div className="notification-stat">
          <div className="stat-icon">
            <Bell />
          </div>
          <div>
            <p>همه اعلان‌ها</p>
            <h3>{notifications.length}</h3>
          </div>
        </div>

        <div className="notification-stat unread-stat">
          <div className="stat-icon">
            <CheckCheck />
          </div>
          <div>
            <p>خوانده‌نشده</p>
            <h3>{unreadCount}</h3>
          </div>
        </div>

        <div className="notification-stat reminder-stat">
          <div className="stat-icon">
            <CalendarDays />
          </div>
          <div>
            <p>یادآوری‌ها</p>
            <h3>{reminderCount}</h3>
          </div>
        </div>
      </div>

      <div className="notification-main">
        <div className="notification-header">
          <div className="notification-filters">
            <button
              className={`filter ${activeFilter === "all" ? "active" : ""}`}
              onClick={() => setActiveFilter("all")}
            >
              همه {notifications.length}
            </button>

            <button
              className={`filter ${activeFilter === "unread" ? "active" : ""}`}
              onClick={() => setActiveFilter("unread")}
            >
              خوانده‌نشده {unreadCount}
            </button>

            <button
              className={`filter ${activeFilter === "read" ? "active" : ""}`}
              onClick={() => setActiveFilter("read")}
            >
              خوانده‌شده {readCount}
            </button>

            <button
              className={`filter ${activeFilter === "reminder" ? "active" : ""}`}
              onClick={() => setActiveFilter("reminder")}
            >
              یادآوری‌ها {reminderCount}
            </button>

            <button
              className={`filter ${activeFilter === "activity" ? "active" : ""}`}
              onClick={() => setActiveFilter("activity")}
            >
              فعالیت‌های مسیر {activityCount}
            </button>
          </div>

          <button
            className="mark-all"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
          >
            <Check />
            علامت‌گذاری همه به‌عنوان خوانده‌شده
          </button>
        </div>

        <div className="notification-list">
          {Object.entries(groupedNotifications).map(([date, items]) => (
            <div className="notification-group" key={date}>
              <h4 className="notification-date">{date}</h4>

              {items.map((notification) => (
                <div
                  className={`notification ${
                    !notification.isRead ? "not-read" : ""
                  }`}
                  key={notification._id}
                >
                  <div className="notification-icon">{notification.icon}</div>

                  <div className="notification-detail">
                    <h4>{notification.title}</h4>
                    <p>{notification.description}</p>
                  </div>

                  <div className="notification-time">
                    <Clock3 />
                    <span>
                      {new Date(notification.createdAt).toLocaleTimeString(
                        "fa-IR",
                        {
                          hour: "2-digit",
                          minute: "2-digit",
                        },
                      )}
                    </span>
                  </div>

                  {!notification.isRead && <span className="unread-dot" />}
                </div>
              ))}
            </div>
          ))}

          {filteredNotifications.length === 0 && (
            <div className="notification-empty">
              <Bell />
              <p>اعلانی برای نمایش وجود ندارد.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
