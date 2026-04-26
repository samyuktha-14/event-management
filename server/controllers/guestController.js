import crypto from 'crypto';
import asyncHandler from 'express-async-handler';
import Guest from '../models/Guest.js';
import Event from '../models/Event.js';
import sendEmail from '../utils/sendEmail.js';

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
    for (const g of guests) {
        if (g.name && g.email && !existingEmails.includes(g.email)) {
            const invitationToken = crypto.randomBytes(32).toString('hex');
            newGuests.push({
                eventId,
                name: g.name,
                email: g.email,
                type: g.type || 'Regular',
                rsvpStatus: 'Pending',
                invitationToken
            });
            existingEmails.push(g.email);
        }
    }

    if (newGuests.length > 0) {
        const createdGuests = await Guest.insertMany(newGuests);
        
        // Send emails asynchronously
        for (const guest of createdGuests) {
            const inviteUrl = `${process.env.CLIENT_URL}/invite/${guest.invitationToken}`;
            const message = `
                <h1>You're Invited!</h1>
                <p>Hi ${guest.name},</p>
                <p>You have been invited to the event: <strong>${event.title}</strong>.</p>
                <p><strong>Date:</strong> ${new Date(event.date).toLocaleDateString()}</p>
                <p><strong>Venue:</strong> ${event.venue}</p>
                <p>Please RSVP by clicking the link below:</p>
                <a href="${inviteUrl}" style="padding: 10px 20px; background-color: #8a2be2; color: white; text-decoration: none; border-radius: 5px;">RSVP Now</a>
            `;

            try {
                await sendEmail({
                    email: guest.email,
                    subject: `Invitation: ${event.title}`,
                    html: message,
                });
            } catch (err) {
                console.error(`Error sending email to ${guest.email}:`, err.message);
            }
        }
        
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
        invitationToken: crypto.randomBytes(32).toString('hex'),
    });

    // Send Invitation Email
    const inviteUrl = `${process.env.CLIENT_URL}/invite/${guest.invitationToken}`;
    const message = `
        <h1>You're Invited!</h1>
        <p>Hi ${guest.name},</p>
        <p>You have been invited to the event: <strong>${event.title}</strong>.</p>
        <p><strong>Date:</strong> ${new Date(event.date).toLocaleDateString()}</p>
        <p><strong>Venue:</strong> ${event.venue}</p>
        <p>Please RSVP by clicking the link below:</p>
        <a href="${inviteUrl}" style="padding: 10px 20px; background-color: #8a2be2; color: white; text-decoration: none; border-radius: 5px;">RSVP Now</a>
    `;

    try {
        await sendEmail({
            email: guest.email,
            subject: `Invitation: ${event.title}`,
            html: message,
        });
    } catch (err) {
        console.error('Error sending email:', err.message);
    }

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
// @desc    Get guest by token
// @route   GET /api/guests/invite/:token
// @access  Public
export const getGuestByToken = asyncHandler(async (req, res) => {
    const guest = await Guest.findOne({ invitationToken: req.params.token }).populate('eventId');

    if (!guest) {
        res.status(404);
        throw new Error('Invalid or expired invitation token');
    }

    res.status(200).json(guest);
});

// @desc    Update RSVP status by token
// @route   PUT /api/guests/rsvp/:token
// @access  Public
export const rsvpGuest = asyncHandler(async (req, res) => {
    const { status } = req.body;

    if (!['Accepted', 'Declined'].includes(status)) {
        res.status(400);
        throw new Error('Invalid RSVP status');
    }

    const guest = await Guest.findOneAndUpdate(
        { invitationToken: req.params.token },
        { rsvpStatus: status },
        { new: true }
    );

    if (!guest) {
        res.status(404);
        throw new Error('Invalid or expired invitation token');
    }

    // Emit socket event for real-time update
    if (req.io) {
        req.io.to(guest.eventId.toString()).emit('rsvpUpdate', guest);
    }

    res.status(200).json(guest);
});
