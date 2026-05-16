import { useState, useEffect, useRef } from 'react';
import { messageAPI } from '../../services/api';
import { Card, Avatar, Spinner, EmptyState } from '../layout/UI';
import { Icon } from '../layout/Icons';
import { fmtTime } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import toast from 'react-hot-toast';

export default function MessagesModule() {
  const { user }                      = useAuth();
  const { socket }                    = useSocket();
  const [contacts,  setContacts]      = useState([]);
  const [active,    setActive]        = useState(null);
  const [messages,  setMessages]      = useState([]);
  const [text,      setText]          = useState('');
  const [loadingC,  setLoadingC]      = useState(true);
  const [loadingM,  setLoadingM]      = useState(false);
  const [search,    setSearch]        = useState('');
  const [isMobile,  setIsMobile]      = useState(window.innerWidth <= 768);
  const [isTyping,  setIsTyping]      = useState(false);
  const typingTimeoutRef              = useRef(null);
  const bottomRef                     = useRef(null);

  // Responsive listener
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Load contacts
  useEffect(() => {
    messageAPI.getContacts()
      .then(r => setContacts(r.data.contacts))
      .catch(() => toast.error('Failed to load contacts'))
      .finally(() => setLoadingC(false));
  }, []);

  // Join chat & load messages when active contact changes
  useEffect(() => {
    if (!active || !socket) return;
    
    // Join private chat room
    socket.emit('join_chat', active._id);
    
    const handleMessage = msg => {
      // Only append if it's from the current chat
      const roomId = [user._id, active._id].sort().join('_');
      if (msg.roomId === roomId) {
        setMessages(prev => [...prev, msg]);
      }
    };

    const handleTyping = data => {
      if (data.userId === active._id) setIsTyping(true);
    };

    const handleStopTyping = data => {
      if (data.userId === active._id) setIsTyping(false);
    };

    socket.on('receive_message', handleMessage);
    socket.on('user_typing', handleTyping);
    socket.on('user_stop_typing', handleStopTyping);

    setLoadingM(true);
    messageAPI.getMessages(active._id)
      .then(r => setMessages(r.data.messages))
      .catch(() => toast.error('Failed to load messages'))
      .finally(() => setLoadingM(false));

    return () => {
      socket.off('receive_message', handleMessage);
      socket.off('user_typing', handleTyping);
      socket.off('user_stop_typing', handleStopTyping);
    };
  }, [active, socket, user._id]);

  const handleInputChange = (e) => {
    setText(e.target.value);
    if (!socket || !active) return;

    socket.emit('typing', { receiverId: active._id });

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stop_typing', { receiverId: active._id });
    }, 2000);
  };

  // Scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:'smooth' });
  }, [messages]);

  const send = async () => {
    if (!text.trim() || !active) return;
    try {
      await messageAPI.send(active._id, { content: text });
      setText('');
    } catch(e) { toast.error(e.response?.data?.message || 'Failed to send'); }
  };

  const filtered = contacts.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.rollNo?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fade-in">
      <div className="page-header">
        <div><h2>Messages</h2><p>Faculty–Student communication only</p></div>
      </div>

      <Card style={{ padding:0, overflow:'hidden', height: isMobile ? 'calc(100vh - 180px)' : 560, display:'flex' }}>
        {/* Contact List - Hide if mobile and chat is active */}
        {(!isMobile || !active) && (
          <div className="chat-panel-contacts" style={{ width: isMobile ? '100%' : 260, flexShrink:0, borderRight:'1px solid var(--border)', display:'flex', flexDirection:'column' }}>
            <div style={{ padding:'14px 14px 10px', borderBottom:'1px solid var(--border)' }}>
              <div style={{ position:'relative' }}>
                <input className="form-input" value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search…" style={{ paddingLeft:34, fontSize:13 }}/>
                <div style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)' }}>
                  <Icon name="search" size={15} color="var(--light)"/>
                </div>
              </div>
            </div>
            <div style={{ flex:1, overflowY:'auto' }}>
              {loadingC ? <Spinner center /> : filtered.length === 0 ? (
                <p style={{ textAlign:'center', padding:20, color:'var(--light)', fontSize:13 }}>No contacts</p>
              ) : filtered.map(c => (
                <div key={c._id} onClick={() => setActive(c)}
                  style={{ display:'flex', alignItems:'center', gap:10, padding:'13px 14px', cursor:'pointer',
                    background: active?._id===c._id ? 'var(--pastel)' : 'white',
                    borderBottom:'1px solid var(--border)', transition:'background .15s' }}>
                  <Avatar name={c.name} size={36}/>
                  <div style={{ flex:1, overflow:'hidden' }}>
                    <div style={{ fontWeight:600, fontSize:13.5, color:'var(--dark)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{c.name}</div>
                    <div style={{ fontSize:11, color:'var(--mid)' }}>{c.rollNo || c.department || ''}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Chat Area - Hide if mobile and no contact selected */}
        {active ? (
          <div className="chat-panel-messages" style={{ flex:1, display:'flex', flexDirection:'column' }}>
            {/* Chat header */}
            <div style={{ padding:'14px 18px', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', gap:12 }}>
              {isMobile && (
                <button onClick={() => setActive(null)} style={{ background:'none', border:'none', padding:0, cursor:'pointer', color:'var(--mid)', marginRight:4 }}>
                  <Icon name="chevron-left" size={20} />
                </button>
              )}
              <Avatar name={active.name} size={36}/>
              <div>
                <div style={{ fontWeight:700, color:'var(--dark)', fontSize: isMobile ? 14 : 16 }}>{active.name}</div>
                <div style={{ fontSize:10, color:'#4ade80' }}>● Online</div>
                {isTyping && <div style={{ fontSize:10, color:'var(--mid)', fontStyle:'italic' }}>Typing...</div>}
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex:1, padding: isMobile ? '12px 14px' : 20, overflowY:'auto', display:'flex', flexDirection:'column' }}>
              {loadingM ? <Spinner center /> : messages.length === 0 ? (
                <div style={{ textAlign:'center', color:'var(--light)', marginTop:40 }}>
                  <div style={{ fontSize:36, marginBottom:8 }}>💬</div>
                  <p style={{ fontSize:13 }}>Start the conversation</p>
                </div>
              ) : messages.map((m, i) => {
                const isMe = (m.sender?._id || m.sender) === user._id;
                return (
                  <div key={i} style={{ display:'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', marginBottom: 4 }}>
                    <div>
                      <div className={`chat-bubble ${isMe ? 'chat-sent' : 'chat-recv'}`}>{m.content}</div>
                      <div style={{ fontSize:9, color:'var(--light)', textAlign: isMe ? 'right' : 'left', marginTop:2 }}>
                        {m.createdAt ? fmtTime(m.createdAt) : 'now'}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef}/>
            </div>

            {/* Input */}
            <div style={{ padding: isMobile ? '10px 12px' : '12px 16px', borderTop:'1px solid var(--border)', display:'flex', gap:10 }}>
              <input className="form-input" value={text}
                onChange={handleInputChange}
                onKeyDown={e => e.key==='Enter' && !e.shiftKey && send()}
                placeholder="Type a message…" style={{ flex:1, fontSize: isMobile ? 13 : 14 }}/>
              <button onClick={send}
                style={{ background:'linear-gradient(135deg,var(--sky),var(--accent))', border:'none', borderRadius:10, padding: isMobile ? '8px 12px' : '10px 14px', cursor:'pointer', boxShadow:'0 4px 12px rgba(56,189,248,.3)', display:'flex', alignItems:'center' }}>
                <Icon name="send" size={16} color="white"/>
              </button>
            </div>
          </div>
        ) : !isMobile && (
          <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:12 }}>
            <div style={{ fontSize:48 }}>💬</div>
            <p style={{ fontSize:14, color:'var(--mid)' }}>Select a contact to start messaging</p>
          </div>
        )}
      </Card>
    </div>
  );
}

