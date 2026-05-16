import { useState, useEffect, useRef } from 'react';
import { useSocket } from '../../context/SocketContext';
import { messageAPI } from '../../services/api';
import { Icon } from './Icons';
import { Avatar } from './UI';
import { fmtTime } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function NotificationBell() {
  const { notifications, setNotifications, unreadNotifications, setUnreadNotifications } = useSocket();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch initial notifications
  useEffect(() => {
    setLoading(true);
    messageAPI.getNotifications()
      .then(r => {
        setNotifications(r.data.notifications);
        const unread = r.data.notifications.filter(n => !n.isRead).length;
        setUnreadNotifications(unread);
      })
      .catch(e => console.error('Failed to load notifications', e))
      .finally(() => setLoading(false));
  }, [setNotifications, setUnreadNotifications]);

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      // Potentially mark all as read or just leave it for the user
    }
  };

  const markAsRead = async (id) => {
    try {
      await messageAPI.markNotificationRead(id);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
      setUnreadNotifications(prev => Math.max(0, prev - 1));
    } catch (e) {
      toast.error('Failed to mark as read');
    }
  };

  return (
    <div className="notification-bell-container" ref={dropdownRef} style={{ position: 'relative' }}>
      <button 
        className="nav-icon-btn" 
        onClick={toggleDropdown}
        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--mid)' }}
      >
        <Icon name="bell" size={20} />
        {unreadNotifications > 0 && (
          <span className="notification-badge" style={{ 
            position: 'absolute', top: 4, right: 4, background: '#FB7185', color: 'white', 
            fontSize: 10, fontWeight: 'bold', minWidth: 16, height: 16, borderRadius: 8, 
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px',
            boxShadow: '0 0 0 2px white'
          }}>
            {unreadNotifications > 9 ? '9+' : unreadNotifications}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="notification-dropdown fade-in" style={{ 
          position: 'absolute', top: '100%', right: 0, width: 300, background: 'white', 
          borderRadius: 12, boxShadow: '0 10px 25px rgba(0,0,0,0.15)', zIndex: 100, 
          marginTop: 8, overflow: 'hidden', border: '1px solid var(--border)' 
        }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>Notifications</h4>
            <span style={{ fontSize: 11, color: 'var(--mid)' }}>{notifications.length} recent</span>
          </div>

          <div style={{ maxHeight: 360, overflowY: 'auto' }}>
            {loading ? (
              <div style={{ padding: 20, textAlign: 'center', color: 'var(--light)' }}>Loading...</div>
            ) : notifications.length === 0 ? (
              <div style={{ padding: 30, textAlign: 'center', color: 'var(--light)' }}>
                <Icon name="bell" size={32} style={{ opacity: 0.3, marginBottom: 8 }} />
                <p style={{ fontSize: 13, margin: 0 }}>No notifications yet</p>
              </div>
            ) : (
              notifications.map(n => (
                <div 
                  key={n._id} 
                  onClick={() => markAsRead(n._id)}
                  style={{ 
                    padding: '12px 16px', borderBottom: '1px solid var(--border)', cursor: 'pointer',
                    background: n.isRead ? 'transparent' : 'var(--pastel)', transition: 'background 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', gap: 12 }}>
                    <Avatar name={n.sender?.name || 'LMS'} size={32} />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                        <span style={{ fontSize: 13, fontWeight: n.isRead ? 600 : 700, color: 'var(--dark)' }}>{n.title}</span>
                        <span style={{ fontSize: 10, color: 'var(--mid)' }}>{fmtTime(n.createdAt)}</span>
                      </div>
                      <p style={{ fontSize: 12, color: 'var(--mid)', margin: 0, lineHeight: 1.4 }}>{n.message}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          
          <div style={{ padding: '10px', textAlign: 'center', borderTop: '1px solid var(--border)' }}>
            <button style={{ background: 'none', border: 'none', color: 'var(--sky)', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
              View All Notifications
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
