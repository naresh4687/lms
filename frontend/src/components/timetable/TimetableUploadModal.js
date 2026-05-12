import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Icon } from '../layout/Icons';
import { timetableAPI } from '../../services/api';
import toast from 'react-hot-toast';
import * as xlsx from 'xlsx';

export default function TimetableUploadModal({ onClose, onSuccess, year }) {
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelection = (selectedFile) => {
    const validTypes = ['text/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
    if (!validTypes.includes(selectedFile.type) && !selectedFile.name.match(/\.(csv|xls|xlsx)$/i)) {
      toast.error('Please upload a valid CSV or Excel file');
      return;
    }
    setFile(selectedFile);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelection(e.target.files[0]);
    }
  };

  const downloadTemplate = () => {
    const csvContent = "data:text/csv;charset=utf-8,Time,Monday,Tuesday,Wednesday,Thursday,Friday\n9:00-10:00,BDA,ML,CC,BDA,ML\n10:05-11:05,ML,BDA,ML,CC,BDA\n11:10-12:10,CC,CC,BDA,ML,CC\n12:10-1:00,LUNCH,LUNCH,LUNCH,LUNCH,LUNCH\n1:00-2:00,LAB,LAB,ML,LAB,LAB\n2:05-3:05,BDA,ML,CC,BDA,-\n3:10-4:10,-,BDA,-,CC,-";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "timetable_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleUpload = async () => {
    if (!file) return toast.error('Please select a file first');
    try {
      setIsUploading(true);

      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = xlsx.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const rows = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: '-' });

          if (rows.length === 0) {
            setIsUploading(false);
            return toast.error('No valid timetable rows found');
          }

          const firstRowKeys = Object.keys(rows[0]).map(k => k.trim().toLowerCase());
          const required = ['time', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
          const missing = required.filter(k => !firstRowKeys.includes(k));
          
          if (missing.length > 0) {
            setIsUploading(false);
            return toast.error(`Missing required columns: ${missing.join(', ')}`);
          }

          const parsedSchedule = rows.map(row => {
            const normalizedRow = {};
            Object.keys(row).forEach(k => {
              normalizedRow[k.trim().toLowerCase()] = row[k];
            });
            return {
              time: String(normalizedRow.time || row.Time || '-').trim(),
              Monday: String(normalizedRow.monday || row.Monday || '-').trim(),
              Tuesday: String(normalizedRow.tuesday || row.Tuesday || '-').trim(),
              Wednesday: String(normalizedRow.wednesday || row.Wednesday || '-').trim(),
              Thursday: String(normalizedRow.thursday || row.Thursday || '-').trim(),
              Friday: String(normalizedRow.friday || row.Friday || '-').trim()
            };
          }).filter(row => row.time !== '-');

          if (parsedSchedule.length === 0) {
            setIsUploading(false);
            return toast.error('No valid timetable rows found');
          }

          console.log("PARSED UPLOAD SCHEDULE:", parsedSchedule);
          
          // Optimistic UI Update!
          onSuccess(parsedSchedule);

          // Silent background sync
          const formData = new FormData();
          formData.append('timetableFile', file);
          formData.append('year', year);
          await timetableAPI.upload(formData);
          toast.success('Timetable uploaded successfully!', { id: 'timetable-toast' });
        } catch (err) {
          toast.error('Failed to parse timetable file', { id: 'timetable-toast' });
          setIsUploading(false);
        }
      };
      reader.readAsArrayBuffer(file);
    } catch (e) {
      toast.error('Failed to process file', { id: 'timetable-toast' });
      setIsUploading(false);
    }
  };

  const modalContent = (
    <AnimatePresence>
      <motion.div 
        className="premium-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => e.target === e.currentTarget && !isUploading && onClose()}
      >
        <motion.div 
          className="premium-modal"
          style={{ width: '100%', maxWidth: '500px', borderRadius: '20px' }}
          initial={{ scale: 0.96, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 20 }}
          transition={{ type: "spring", bounce: 0.3, duration: 0.5 }}
        >
          <div className="premium-modal-header-sticky">
            <h3 className="premium-modal-title">Upload Timetable</h3>
            <button type="button" className="premium-modal-close" onClick={onClose} disabled={isUploading}>
              <Icon name="x" size={18} />
            </button>
          </div>

          <div className="premium-modal-body" style={{ padding: '32px' }}>
            <div 
              className={`drag-drop-zone ${isDragging ? 'dragging' : ''}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => !isUploading && fileInputRef.current?.click()}
              style={{
                border: `2px dashed ${isDragging ? 'var(--sky)' : 'var(--border)'}`,
                background: isDragging ? 'var(--pastel)' : 'var(--bg)',
                borderRadius: '16px',
                padding: '48px 24px',
                textAlign: 'center',
                cursor: isUploading ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                opacity: isUploading ? 0.7 : 1
              }}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                style={{ display: 'none' }}
                accept=".csv,.xls,.xlsx"
                disabled={isUploading}
              />
              
              {file ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'white', padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--sky)', width: '100%', maxWidth: '300px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
                    <div style={{ color: 'var(--sky)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Icon name="file" size={20} />
                    </div>
                    <div style={{ textAlign: 'left', overflow: 'hidden' }}>
                      <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--sky)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{file.name}</div>
                      <div style={{ fontSize: '12px', color: 'var(--mid)' }}>{(file.size / 1024).toFixed(0)} KB</div>
                    </div>
                  </div>
                  <button 
                    type="button" 
                    onClick={(e) => { e.stopPropagation(); setFile(null); }}
                    style={{ background: '#FFF1F2', color: 'var(--error)', border: 'none', width: '28px', height: '28px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginLeft: '10px' }}
                    disabled={isUploading}
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </div>
              ) : (
                <>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>📁</div>
                  <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '8px', color: 'var(--dark)' }}>Drag & Drop Excel File</h3>
                  <p style={{ color: 'var(--mid)', fontSize: '14px', marginBottom: '0' }}>Supports .csv, .xls, .xlsx formats</p>
                </>
              )}
            </div>

            <div style={{ textAlign: 'center', marginTop: '24px' }}>
              <button type="button" className="premium-btn premium-btn-secondary" onClick={downloadTemplate} style={{ padding: '8px 16px', fontSize: '13px' }}>
                <Icon name="download" size={14} /> Download Sample Template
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
              disabled={isUploading}
            >
              Cancel
            </motion.button>
            <motion.button 
              type="button" 
              whileHover={{ scale: 1.02 }} 
              whileTap={{ scale: 0.98 }} 
              className="premium-btn premium-btn-primary" 
              onClick={handleUpload}
              disabled={isUploading || !file}
              style={{ minWidth: '140px' }}
            >
              {isUploading ? (
                <><span className="spinner-small" style={{width: 14, height: 14, marginRight: 6}}/> Uploading...</>
              ) : (
                <>Upload</>
              )}
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
