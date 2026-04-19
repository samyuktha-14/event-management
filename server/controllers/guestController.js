import asyncHandler from 'express-async-handler';
import Guest from '../models/Guest.js';
import Event from '../models/Event.js';

export const addGuestsBulk = asyncHandler(async (req, res) => {
    const { guests } = req.body;
    const eventId = req.params.eventId;

    if (!guests || !Array.isArray(guests) || guests.length === 0) {
        res.status(400);
        throw new Error('Please provide an array of guests');
    }

    const event = await Event.findById(eventId);
    if (!event) {
        res.status(404);
        throw new Error('Event not found');
    }

    const existingGuests = await Guest.find({ eventId });
    const existingEmails = existingGuests.map(g => g.email);

    const newGuests = [];
    guests.forEach(g => {
        if (g.name && g.email && !existingEmails.includes(g.email)) {
            newGuests.push({
                eventId,
                name: g.name,
                email: g.email,
                type: g.type || 'Regular',
                rsvpStatus: 'Pending'
            });
            existingEmails.push(g.email);
        }
    });

    if (newGuests.length > 0) {
        const createdGuests = await Guest.insertMany(newGuests);
        res.status(201).json(createdGuests);
    } else {
        res.status(200).json([]);
    }
});

// @desc    Get complete list of guests for an event
// @route   GET /api/events/:eventId/guests
// @access  Private
export const getGuests = asyncHandler(async (req, res) => {
    const guests = await Guest.find({ eventId: req.params.eventId });
    res.status(200).json(guests);
});

// @desc    Add a guest to an event
// @route   POST /api/events/:eventId/guests
// @access  Private
export const addGuest = asyncHandler(async (req, res) => {
    const { name, email, type } = req.body;
    const eventId = req.params.eventId;

    if (!name || !email) {
        res.status(400);
        throw new Error('Please add all required fields');
    }

    const event = await Event.findById(eventId);
    if (!event) {
        res.status(404);
        throw new Error('Event not found');
    }

    const guestExists = await Guest.findOne({ email, eventId });
    if (guestExists) {
        res.status(400);
        throw new Error('Guest is already added to this event');
    }

    const guest = await Guest.create({
        eventId,
        name,
        email,
        type: type || 'Regular',
        rsvpStatus: 'Pending',
    });

    res.status(201).json(guest);
});

// @desc    Update guest status/info
// @route   PUT /api/guests/:id
// @access  Private
export const updateGuest = asyncHandler(async (req, res) => {
    const guest = await Guest.findById(req.params.id);

    if (!guest) {
        res.status(404);
        throw new Error('Guest not found');
    }

    const updatedGuest = await Guest.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
    });

    res.status(200).json(updatedGuest);
});

// @desc    Remove guest from event
// @route   DELETE /api/guests/:id
// @access  Private
export const deleteGuest = asyncHandler(async (req, res) => {
    const guest = await Guest.findById(req.params.id);

    if (!guest) {
        res.status(404);
        throw new Error('Guest not found');
    }

    await guest.deleteOne();

    res.status(200).json({ id: req.params.id });
});
