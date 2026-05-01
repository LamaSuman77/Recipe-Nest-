import { useEffect, useMemo, useState } from 'react';
import { FaBell } from 'react-icons/fa';
import notificationService from '../../services/notificationService';

// Dropdown bell that shows unread notifications.
const NotificationBell = () => {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);

  // Refresh notifications on mount and every minute.
  useEffect(() => {
    let timer;
    const load = async () => {
      try {
        setItems(await notificationService.getNotifications());
      } catch (error) {
        setItems([]);
      }
    };
    load();
    timer = setInterval(load, 60000);
    return () => clearInterval(timer);
  }, []);

  const unreadCount = useMemo(() => items.filter((item) => !item.isRead).length, [items]);

  // Marks all notifications as read.
  const markAll = async () => {
    await notificationService.markAllAsRead();
    setItems((prev) => prev.map((item) => ({ ...item, isRead: true })));
  };

  return (
    <div className="notify-wrap">
      <button className="icon-btn" onClick={() => setOpen((v) => !v)} aria-label="Open notifications">
        <FaBell />
        {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
      </button>
      {open && (
        <div className="notify-dropdown card">
          <div className="notify-head">
            <strong>Notifications</strong>
            <button className="btn btn-ghost" onClick={markAll}>Mark all as read</button>
          </div>
          {items.length === 0 ? <p>No notifications.</p> : items.slice(0, 8).map((item) => (
            <div key={item._id} className={`notify-item ${item.isRead ? 'read' : 'unread'}`}>
              <p>{item.message}</p>
              <small>{new Date(item.createdAt).toLocaleString()}</small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
