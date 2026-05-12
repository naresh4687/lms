import React, { useState, useEffect } from 'react';
import { Btn, Card, Spinner } from '../layout/UI';
import { calendarAPI } from '../../services/api';
import AddEventModal from '../calendar/AddEventModal';
import EventDetailsModal from '../calendar/EventDetailsModal';
import toast from 'react-hot-toast';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function CalendarModule({ year }) {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const yearNum = {'Batch 2029':1,'Batch 2028':2,'Batch 2027':3,'Batch 2026':4,'I Year':1,'II Year':2,'III Year':3,'IV Year':4}[year]||Number(year)||1;

  useEffect(() => {
    loadEvents();
  }, [year]);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const { data } = await calendarAPI.getEvents({ year: yearNum });
      setEvents(data.events || []);
    } catch (err) {
      toast.error('Failed to load calendar events');
    } finally {
      setLoading(false);
    }
  };

  const month = currentDate.getMonth();
  const yr = currentDate.getFullYear();
  const firstDay = new Date(yr, month, 1).getDay();
  const daysInMonth = new Date(yr, month + 1, 0).getDate();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(yr, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(yr, month + 1, 1));
  };

  const getEventColor = (type) => {
    const colors = {
      'Assignment': '#e11d48',
      'Assessment': '#7c3aed',
      'Exam': '#0284c7',
      'Project': '#ea580c',
      'Event': '#16a34a'
    };
    return colors[type] || 'var(--dark)';
  };

  // Group events by day for the calendar grid
  const getEventsForDay = (d) => {
    const dateStr = `${yr}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    return events.filter(e => e.date === dateStr);
  };

  // Upcoming events are events from today onwards, sorted by date
  const upcomingEvents = events
    .filter(e => new Date(e.date) >= new Date(today.getFullYear(), today.getMonth(), today.getDate()))
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 10); // Show max 10 upcoming

  const handleEventAdded = (newEvent) => {
    setEvents([...events, newEvent]);
    setIsAddModalOpen(false);
  };

  const handleEventEdited = (updatedEvent) => {
    setEvents(events.map(e => e._id === updatedEvent._id ? updatedEvent : e));
    setSelectedEvent(null);
  };

  const handleEventDeleted = (eventId) => {
    setEvents(events.filter(e => e._id !== eventId));
    setSelectedEvent(null);
  };

  if (loading) return <Spinner center />;

  return (
    <div className="fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 26, fontWeight: 800, color: 'var(--dark)' }}>Calendar</h2>
          <p style={{ fontSize: 14, color: 'var(--mid)', marginTop: 4 }}>Deadlines, tests and events · {year}</p>
        </div>
        <Btn icon="plus" onClick={() => setIsAddModalOpen(true)}>Add Event</Btn>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20 }}>
        <Card style={{ padding: 24, borderRadius: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <button onClick={handlePrevMonth} style={{ background: 'var(--pastel)', border: 'none', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontWeight: 700, fontSize: 16, color: 'var(--dark)' }}>‹</button>
            <h3 style={{ fontFamily: 'Nunito', fontWeight: 800, fontSize: 18, color: 'var(--dark)' }}>{MONTHS[month]} {yr}</h3>
            <button onClick={handleNextMonth} style={{ background: 'var(--pastel)', border: 'none', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontWeight: 700, fontSize: 16, color: 'var(--dark)' }}>›</button>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, marginBottom: 8 }}>
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
              <div key={d} style={{ textAlign: 'center', fontSize: 12, fontWeight: 700, color: 'var(--mid)', padding: '4px 0' }}>{d}</div>
            ))}
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
            {[...Array(firstDay)].map((_, i) => <div key={'empty' + i} />)}
            
            {[...Array(daysInMonth)].map((_, i) => {
              const d = i + 1;
              const dayEvents = getEventsForDay(d);
              const isToday = d === today.getDate() && month === today.getMonth() && yr === today.getFullYear();
              
              return (
                <div 
                  key={d} 
                  style={{
                    background: isToday ? '#F0F9FF' : 'var(--bg)',
                    border: isToday ? '2px solid var(--accent)' : '1px solid transparent',
                    borderRadius: 10,
                    padding: '8px 6px',
                    minHeight: 80,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4
                  }}
                >
                  <div style={{ fontWeight: isToday ? 800 : 600, fontSize: 13, color: isToday ? 'var(--accent)' : 'var(--dark)', marginBottom: 2 }}>{d}</div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1 }}>
                    {dayEvents.map(e => (
                      <div 
                        key={e._id} 
                        onClick={() => setSelectedEvent(e)}
                        style={{
                          background: getEventColor(e.type) + '22',
                          color: getEventColor(e.type),
                          borderRadius: 4,
                          padding: '2px 6px',
                          fontSize: 10,
                          fontWeight: 700,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          border: `1px solid ${getEventColor(e.type)}44`
                        }}
                        title={e.title}
                      >
                        {e.title}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Card style={{ padding: 20, borderRadius: 16 }}>
            <h3 style={{ fontFamily: 'Nunito', fontWeight: 800, fontSize: 16, marginBottom: 16, color: 'var(--dark)' }}>Upcoming Events</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {upcomingEvents.length > 0 ? (
                upcomingEvents.map(e => {
                  const evDate = new Date(e.date);
                  return (
                    <div 
                      key={e._id} 
                      onClick={() => setSelectedEvent(e)}
                      style={{
                        display: 'flex', 
                        gap: 12, 
                        alignItems: 'center', 
                        padding: '12px', 
                        background: 'var(--bg)', 
                        borderRadius: 12, 
                        borderLeft: `4px solid ${getEventColor(e.type)}`,
                        cursor: 'pointer',
                        transition: 'transform 0.2s',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                      }}
                      onMouseOver={(ev) => ev.currentTarget.style.transform = 'translateY(-2px)'}
                      onMouseOut={(ev) => ev.currentTarget.style.transform = 'translateY(0)'}
                    >
                      <div style={{ textAlign: 'center', minWidth: 36 }}>
                        <div style={{ fontSize: 18, fontWeight: 800, color: getEventColor(e.type), lineHeight: 1 }}>{evDate.getDate()}</div>
                        <div style={{ fontSize: 10, color: 'var(--mid)', fontWeight: 700, textTransform: 'uppercase', marginTop: 2 }}>{MONTHS[evDate.getMonth()].slice(0, 3)}</div>
                      </div>
                      <div style={{ overflow: 'hidden' }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--dark)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{e.title}</div>
                        <div style={{ fontSize: 11, color: 'var(--mid)', fontWeight: 600, marginTop: 2 }}>{e.type}</div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                  <div style={{ fontSize: 24, opacity: 0.5, marginBottom: 8 }}>📅</div>
                  <p style={{ fontSize: 13, color: 'var(--mid)', fontWeight: 600 }}>No upcoming events</p>
                </div>
              )}
            </div>
          </Card>
          
          <Card style={{ padding: 20, borderRadius: 16 }}>
            <h3 style={{ fontFamily: 'Nunito', fontWeight: 800, fontSize: 16, marginBottom: 16, color: 'var(--dark)' }}>Legend</h3>
            {['Assignment', 'Assessment', 'Exam', 'Project', 'Event'].map(type => (
              <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div style={{ width: 12, height: 12, borderRadius: 4, background: getEventColor(type) }} />
                <span style={{ fontSize: 13, color: 'var(--mid)', fontWeight: 600 }}>{type}</span>
              </div>
            ))}
          </Card>
        </div>
      </div>

      {isAddModalOpen && (
        <AddEventModal 
          onClose={() => setIsAddModalOpen(false)} 
          onSuccess={handleEventAdded}
          year={yearNum} 
        />
      )}

      {selectedEvent && (
        <EventDetailsModal 
          event={selectedEvent} 
          onClose={() => setSelectedEvent(null)} 
          onDelete={handleEventDeleted}
          onEdit={handleEventEdited}
        />
      )}
    </div>
  );
}
