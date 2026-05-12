import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Icon } from '../layout/Icons';
import { timetableAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function EditTimetableModal({ onClose, onSuccess, year, initialSchedule }) {
  const [schedule, setSchedule] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    
    if (initialSchedule && initialSchedule.length > 0) {
      setSchedule(JSON.parse(JSON.stringify(initialSchedule)));
    } else {
      // Default empty schedule
      setSchedule([
        { time: '9:00-10:00', Monday: '-', Tuesday: '-', Wednesday: '-', Thursday: '-', Friday: '-' },
        { time: '10:05-11:05', Monday: '-', Tuesday: '-', Wednesday: '-', Thursday: '-', Friday: '-' },
        { time: '11:10-12:10', Monday: '-', Tuesday: '-', Wednesday: '-', Thursday: '-', Friday: '-' },
        { time: '12:10-1:00', Monday: 'LUNCH', Tuesday: 'LUNCH', Wednesday: 'LUNCH', Thursday: 'LUNCH', Friday: 'LUNCH' },
        { time: '1:00-2:00', Monday: '-', Tuesday: '-', Wednesday: '-', Thursday: '-', Friday: '-' },
        { time: '2:05-3:05', Monday: '-', Tuesday: '-', Wednesday: '-', Thursday: '-', Friday: '-' },
        { time: '3:10-4:10', Monday: '-', Tuesday: '-', Wednesday: '-', Thursday: '-', Friday: '-' }
      ]);
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [initialSchedule]);

  const handleCellChange = (index, field, value) => {
    const newSchedule = [...schedule];
    newSchedule[index][field] = value;
    setSchedule(newSchedule);
  };

  const addRow = () => {
    setSchedule([...schedule, { time: '', Monday: '-', Tuesday: '-', Wednesday: '-', Thursday: '-', Friday: '-' }]);
  };

  const removeRow = (index) => {
    const newSchedule = [...schedule];
    newSchedule.splice(index, 1);
    setSchedule(newSchedule);
  };

  const handleSubmit = async () => {
    // Basic validation
    for (let i = 0; i < schedule.length; i++) {
      if (!schedule[i].time.trim()) {
        return toast.error(`Row ${i + 1} is missing a time value`);
      }
    }

    try {
      setIsSubmitting(true);
      onSuccess(schedule); // Immediate UI update
      
      await timetableAPI.update({ year, schedule });
      toast.success('Timetable saved successfully!', { id: 'timetable-toast' });
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to save timetable', { id: 'timetable-toast' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalContent = (
    <AnimatePresence>
      <motion.div 
        className="premium-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => e.target === e.currentTarget && !isSubmitting && onClose()}
      >
        <motion.div 
          className="premium-modal"
          style={{ width: '100%', maxWidth: '900px', maxHeight: '90vh', borderRadius: '20px' }}
          initial={{ scale: 0.96, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 20 }}
          transition={{ type: "spring", bounce: 0.3, duration: 0.5 }}
        >
          <div className="premium-modal-header-sticky">
            <div>
              <h3 className="premium-modal-title">Edit Timetable - {year}</h3>
              <p style={{ fontSize: 13, color: 'var(--mid)', marginTop: 2 }}>Update time slots and subjects manually. Use "-" for empty slots.</p>
            </div>
            <button type="button" className="premium-modal-close" onClick={onClose} disabled={isSubmitting}>
              <Icon name="x" size={18} />
            </button>
          </div>

          <div className="premium-modal-body" style={{ padding: '24px' }}>
            <div style={{ overflowX: 'auto', background: 'white', border: '1px solid var(--border)', borderRadius: '12px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '700px' }}>
                <thead>
                  <tr>
                    <th style={{ padding: '12px', textAlign: 'left', background: 'var(--pastel)', borderBottom: '1px solid var(--border)', color: 'var(--dark)', fontSize: '13px', fontWeight: 700, width: '140px' }}>Time</th>
                    {days.map(d => (
                      <th key={d} style={{ padding: '12px', textAlign: 'center', background: 'var(--pastel)', borderBottom: '1px solid var(--border)', color: 'var(--dark)', fontSize: '13px', fontWeight: 700 }}>{d}</th>
                    ))}
                    <th style={{ padding: '12px', textAlign: 'center', background: 'var(--pastel)', borderBottom: '1px solid var(--border)', width: '40px' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {schedule.map((row, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '8px 12px' }}>
                        <input 
                          className="premium-input" 
                          value={row.time} 
                          onChange={(e) => handleCellChange(i, 'time', e.target.value)}
                          placeholder="e.g. 9:00-10:00"
                          style={{ padding: '8px', fontSize: '13px', background: 'var(--bg)' }}
                        />
                      </td>
                      {days.map(d => (
                        <td key={d} style={{ padding: '8px' }}>
                          <input 
                            className="premium-input" 
                            value={row[d]} 
                            onChange={(e) => handleCellChange(i, d, e.target.value)}
                            style={{ padding: '8px', fontSize: '13px', textAlign: 'center' }}
                          />
                        </td>
                      ))}
                      <td style={{ padding: '8px', textAlign: 'center' }}>
                        <button 
                          type="button" 
                          onClick={() => removeRow(i)}
                          style={{ background: '#FFF1F2', color: 'var(--error)', border: 'none', width: '28px', height: '28px', borderRadius: '6px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                          title="Remove Row"
                        >
                          <Icon name="trash" size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div style={{ marginTop: '16px' }}>
              <button type="button" className="premium-btn premium-btn-secondary" onClick={addRow} style={{ padding: '8px 16px', fontSize: '13px' }}>
                <Icon name="plus" size={14} /> Add Time Slot
              </button>
            </div>
          </div>

          <div className="premium-modal-footer">
            <motion.button 
              type="button" 
              whileHover={{ scale: 1.02 }} 
              whileTap={{ scale: 0.98 }} 
              className="premium-btn premium-btn-secondary" 
              onClick={onClose} 
              disabled={isSubmitting}
            >
              Cancel
            </motion.button>
            <motion.button 
              type="button" 
              whileHover={{ scale: 1.02 }} 
              whileTap={{ scale: 0.98 }} 
              className="premium-btn premium-btn-primary" 
              onClick={handleSubmit}
              disabled={isSubmitting}
              style={{ minWidth: '160px' }}
            >
              {isSubmitting ? (
                <><span className="spinner-small" style={{width: 14, height: 14, marginRight: 6}}/> Saving...</>
              ) : (
                <>Save Timetable</>
              )}
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
