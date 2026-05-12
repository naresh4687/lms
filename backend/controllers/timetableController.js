const Timetable = require('../models/Timetable');
const xlsx = require('xlsx');
const fs = require('fs');

exports.getTimetable = async (req, res) => {
  try {
    const facultyId = req.user?._id || req.user?.id;
    if (!facultyId) return res.status(401).json({ message: "Unauthorized: faculty id missing" });

    const { year } = req.query;
    const yearMap = { 'I Year': 1, 'II Year': 2, 'III Year': 3, 'IV Year': 4 };
    const normalizedYear = yearMap[year] || Number(year);
    if (!normalizedYear || isNaN(normalizedYear)) {
      return res.status(400).json({ success: false, message: 'Invalid year value' });
    }

    console.log("GET year:", normalizedYear, "facultyId:", facultyId);
    
    // Temporarily removed faculty filter to verify if data exists
    let timetable = await Timetable.findOne({ year: normalizedYear }).sort({ updatedAt: -1 });

    console.log("Returned timetable:", timetable);

    if (!timetable) {
      // Return empty schedule if none exists
      timetable = { year: normalizedYear, schedule: [] };
    }
    
    res.status(200).json({ success: true, timetable });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error fetching timetable' });
  }
};

exports.updateTimetable = async (req, res) => {
  try {
    const facultyId = req.user?._id || req.user?.id;
    if (!facultyId) return res.status(401).json({ message: "Unauthorized: faculty id missing" });

    const { year, schedule } = req.body;
    if (!year || !schedule) {
      return res.status(400).json({ success: false, message: 'Year and schedule are required' });
    }

    const yearMap = { 'I Year': 1, 'II Year': 2, 'III Year': 3, 'IV Year': 4 };
    const normalizedYear = yearMap[year] || Number(year);
    if (!normalizedYear || isNaN(normalizedYear)) {
      return res.status(400).json({ success: false, message: 'Invalid year value' });
    }

    console.log("UPDATE year:", normalizedYear, "facultyId:", facultyId);
    const timetable = await Timetable.findOneAndUpdate(
      { year: normalizedYear, faculty: facultyId },
      { year: normalizedYear, faculty: facultyId, schedule },
      { new: true, upsert: true, runValidators: true }
    );
    console.log("Saved timetable:", timetable);

    res.status(200).json({ success: true, message: 'Timetable updated successfully', timetable });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error updating timetable' });
  }
};

exports.uploadTimetable = async (req, res) => {
  try {
    const facultyId = req.user?._id || req.user?.id;
    if (!facultyId) return res.status(401).json({ message: "Unauthorized: faculty id missing" });

    console.log("UPLOAD year:", req.body.year, "facultyId:", facultyId);

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const { year } = req.body;
    if (!year) {
      if (req.file.path) fs.unlinkSync(req.file.path);
      return res.status(400).json({ success: false, message: 'Year is required' });
    }

    const yearMap = { 'I Year': 1, 'II Year': 2, 'III Year': 3, 'IV Year': 4 };
    const normalizedYear = yearMap[year] || Number(year);
    if (!normalizedYear || isNaN(normalizedYear)) {
      if (req.file.path) fs.unlinkSync(req.file.path);
      return res.status(400).json({ success: false, message: 'Invalid year value' });
    }

    let workbook;
    if (req.file.path) {
      workbook = xlsx.readFile(req.file.path);
    } else if (req.file.buffer) {
      workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    } else {
      return res.status(400).json({ success: false, message: 'Invalid file format or missing file data' });
    }

    const sheetName = workbook.SheetNames[0];
    const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: '-' });
    
    console.log("Parsed rows:", data.length);

    if (data.length === 0) {
      if (req.file.path) fs.unlinkSync(req.file.path);
      return res.status(400).json({ success: false, message: 'Empty timetable file' });
    }

    // Check required columns on the first row
    const firstRow = data[0];
    const firstRowKeys = Object.keys(firstRow).map(k => k.trim().toLowerCase());
    const requiredKeys = ['time', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    
    const hasAllRequired = requiredKeys.every(reqKey => firstRowKeys.includes(reqKey));
    if (!hasAllRequired) {
      if (req.file.path) fs.unlinkSync(req.file.path);
      return res.status(400).json({ success: false, message: 'Missing required columns. Expected: Time, Monday, Tuesday, Wednesday, Thursday, Friday' });
    }

    const schedule = [];

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const hasTime = row.Time || row.time;
      if (!hasTime) {
        if (req.file.path) fs.unlinkSync(req.file.path);
        return res.status(400).json({ success: false, message: `Row ${i + 1}: Time column is missing` });
      }

      schedule.push({
        time: String(row.Time || row.time).trim(),
        Monday: String(row.Monday || "-").trim(),
        Tuesday: String(row.Tuesday || "-").trim(),
        Wednesday: String(row.Wednesday || "-").trim(),
        Thursday: String(row.Thursday || "-").trim(),
        Friday: String(row.Friday || "-").trim()
      });
    }

    console.log("FINAL SCHEDULE TO SAVE:", schedule);

    const timetable = await Timetable.findOneAndUpdate(
      { year: normalizedYear, faculty: facultyId },
      { year: normalizedYear, faculty: facultyId, schedule },
      { new: true, upsert: true, runValidators: true }
    );

    console.log("Saved timetable (upload):", timetable);

    if (req.file.path) fs.unlinkSync(req.file.path);

    res.status(200).json({ success: true, message: 'Timetable uploaded successfully', timetable });
  } catch (error) {
    console.error("Upload error details:", error);
    if (req.file && req.file.path) {
      try { fs.unlinkSync(req.file.path); } catch(e) {}
    }
    res.status(500).json({ success: false, message: 'Server error processing file: ' + error.message });
  }
};
