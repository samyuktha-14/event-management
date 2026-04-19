import asyncHandler from 'express-async-handler';
import Event from '../models/Event.js';
import Guest from '../models/Guest.js';
import Task from '../models/Task.js';

// @desc    Get dashboard stats
// @route   GET /api/events/stats
// @access  Private
export const getStats = asyncHandler(async (req, res) => {
    // Only fetch for user's events or all if Admin/Organizer depending on rules
    // By default, assuming we fetch stats for events created by this user
    const events = await Event.find({ createdBy: req.user.id });
    const eventIds = events.map(e => e._id);
    
    const guestsCount = await Guest.countDocuments({ eventId: { $in: eventIds } });
    const pendingTasksCount = await Task.countDocuments({ eventId: { $in: eventIds }, status: 'Pending' });

    res.status(200).json({
        totalEvents: events.length,
        totalGuests: guestsCount,
        pendingTasks: pendingTasksCount,
        upcomingEvents: events.slice(0, 3) 
    });
});

// @desc    Get all events
// @route   GET /api/events
// @access  Private
export const getEvents = asyncHandler(async (req, res) => {
    // Pagination & Filtering can be added here
    const events = await Event.find().populate('createdBy', 'name email');
    res.status(200).json(events);
});

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Private
export const getEvent = asyncHandler(async (req, res) => {
    const event = await Event.findById(req.params.id).populate('createdBy', 'name email');

    if (!event) {
        res.status(404);
        throw new Error('Event not found');
    }

    res.status(200).json(event);
});

// @desc    Create new event
// @route   POST /api/events
// @access  Private
export const createEvent = asyncHandler(async (req, res) => {
    const { title, description, date, time, venue, type } = req.body;

    if (!title || !description || !date || !time || !venue || !type) {
        res.status(400);
        throw new Error('Please add all required fields');
    }

    const event = await Event.create({
        title,
        description,
        date,
        time,
        venue,
        type,
        createdBy: req.user.id,
        status: 'Upcoming',
    });

    // We can emit socket event here if we want global notification of new event
    // req.io.emit('notification', { message: 'A new event was created!' });

    res.status(201).json(event);
});

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private
export const updateEvent = asyncHandler(async (req, res) => {
    const event = await Event.findById(req.params.id);

    if (!event) {
        res.status(404);
        throw new Error('Event not found');
    }

    // Check for user
    if (!req.user) {
        res.status(401);
        throw new Error('User not found');
    }

    // Make sure the logged in user matches the event creator, or is an admin
    if (event.createdBy.toString() !== req.user.id && req.user.role !== 'Admin') {
        res.status(401);
        throw new Error('User not authorized to update this event');
    }

    const updatedEvent = await Event.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
    });

    res.status(200).json(updatedEvent);
});

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private
export const deleteEvent = asyncHandler(async (req, res) => {
    const event = await Event.findById(req.params.id);

    if (!event) {
        res.status(404);
        throw new Error('Event not found');
    }

    // Check for user
    if (!req.user) {
        res.status(401);
        throw new Error('User not found');
    }

    // Make sure the logged in user matches the event creator, or is an admin
    if (event.createdBy.toString() !== req.user.id && req.user.role !== 'Admin') {
        res.status(401);
        throw new Error('User not authorized to delete this event');
    }

    await event.deleteOne();

    res.status(200).json({ id: req.params.id });
});
