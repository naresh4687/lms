const CalendarEvent = require('../models/CalendarEvent');

exports.getEvents = async (req, res) => {
  try {
    const facultyId = req.user?._id || req.user?.id;
    if (!facultyId) return res.status(401).json({ message: "Unauthorized: faculty id missing" });

    const { year } = req.query;
    const yearMap = { 'I Year': 1, 'II Year': 2, 'III Year': 3, 'IV Year': 4 };
    const normalizedYear = yearMap[year] || Number(year);

    if (!normalizedYear || isNaN(normalizedYear)) {
      return res.status(400).json({ success: false, message: 'Invalid year value' });
    }

    const events = await CalendarEvent.find({ year: normalizedYear, faculty: facultyId }).sort({ date: 1, time: 1 });
    res.status(200).json({ success: true, events });
  } catch (error) {
    console.error("Error fetching calendar events:", error);
    res.status(500).json({ success: false, message: 'Server error fetching events' });
  }
};

exports.createEvent = async (req, res) => {
  try {
    const facultyId = req.user?._id || req.user?.id;
    if (!facultyId) return res.status(401).json({ message: "Unauthorized: faculty id missing" });

    const { title, type, date, time, description, courseId, year } = req.body;
    const yearMap = { 'I Year': 1, 'II Year': 2, 'III Year': 3, 'IV Year': 4 };
    const normalizedYear = yearMap[year] || Number(year);

    if (!title || !type || !date || !normalizedYear) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const newEvent = await CalendarEvent.create({
      title,
      type,
      date,
      time: time || '',
      description: description || '',
      courseId: courseId || null,
      year: normalizedYear,
      faculty: facultyId
    });

    res.status(201).json({ success: true, message: 'Event created successfully', event: newEvent });
  } catch (error) {
    console.error("Error creating calendar event:", error);
    res.status(500).json({ success: false, message: 'Server error creating event' });
  }
};

exports.updateEvent = async (req, res) => {
  try {
    const facultyId = req.user?._id || req.user?.id;
    if (!facultyId) return res.status(401).json({ message: "Unauthorized" });

    const { id } = req.params;
    const updateData = req.body;

    const event = await CalendarEvent.findOneAndUpdate(
      { _id: id, faculty: facultyId },
      updateData,
      { new: true, runValidators: true }
    );

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found or unauthorized' });
    }

    res.status(200).json({ success: true, message: 'Event updated successfully', event });
  } catch (error) {
    console.error("Error updating calendar event:", error);
    res.status(500).json({ success: false, message: 'Server error updating event' });
  }
};

exports.deleteEvent = async (req, res) => {
  try {
    const facultyId = req.user?._id || req.user?.id;
    if (!facultyId) return res.status(401).json({ message: "Unauthorized" });

    const { id } = req.params;
    const event = await CalendarEvent.findOneAndDelete({ _id: id, faculty: facultyId });

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found or unauthorized' });
    }

    res.status(200).json({ success: true, message: 'Event deleted successfully', eventId: id });
  } catch (error) {
    console.error("Error deleting calendar event:", error);
    res.status(500).json({ success: false, message: 'Server error deleting event' });
  }
};
