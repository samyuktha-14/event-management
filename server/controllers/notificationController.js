import asyncHandler from 'express-async-handler';
import Notification from '../models/Notification.js';
import Task from '../models/Task.js';
import Event from '../models/Event.js';

export const getNotifications = asyncHandler(async (req, res) => {
    // 1. Fetch all events for user
    const events = await Event.find({ createdBy: req.user.id });
    
    // Separate upcoming vs completed events
    const upcomingEvents = events.filter(e => {
        if (!e.date || !e.time) return false;
        const dateStr = new Date(e.date).toISOString().split('T')[0];
        return new Date(`${dateStr}T${e.time}`) > new Date();
    });
    const upcomingEventIds = upcomingEvents.map(e => e._id);

    const completedEvents = events.filter(e => {
        if (!e.date || !e.time) return true;
        const dateStr = new Date(e.date).toISOString().split('T')[0];
        return new Date(`${dateStr}T${e.time}`) <= new Date();
    });
    const completedEventIds = completedEvents.map(e => e._id);

    // 2. Clean up old TaskAlerts for completed events
    if (completedEventIds.length > 0) {
        const tasksInCompletedEvents = await Task.find({ eventId: { $in: completedEventIds } });
        const taskIdsToClear = tasksInCompletedEvents.map(t => t._id);
        if (taskIdsToClear.length > 0) {
            await Notification.deleteMany({
                userId: req.user.id,
                type: 'TaskAlert',
                referenceId: { $in: taskIdsToClear }
            });
        }
    }

    // 3. Auto-generate overdue task notifications for upcoming events only
    const overdueTasks = await Task.find({
        eventId: { $in: upcomingEventIds },
        status: { $ne: 'Completed' },
        deadline: { $lt: new Date() }
    });

    for (let task of overdueTasks) {
        const msg = `Task OVERDUE: ${task.title}`;
        // Prevent spam - only insert if there isn't already this specific unread alert
        const existingNotify = await Notification.findOne({
            userId: req.user.id,
            referenceId: task._id,
            type: 'TaskAlert',
            message: msg
        });

        if (!existingNotify) {
            await Notification.create({
                userId: req.user.id,
                message: msg,
                type: 'TaskAlert',
                referenceId: task._id
            });
        }
    }

    // 4. Return all valid notifications
    const notifications = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json(notifications);
});

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
export const markAsRead = asyncHandler(async (req, res) => {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
        res.status(404);
        throw new Error('Notification not found');
    }

    // Check for user
    if (!req.user) {
        res.status(401);
        throw new Error('User not found');
    }

    // Make sure the logged in user matches the notification user
    if (notification.userId.toString() !== req.user.id) {
        res.status(401);
        throw new Error('User not authorized');
    }

    const updatedNotification = await Notification.findByIdAndUpdate(
        req.params.id,
        { read: true },
        { new: true }
    );

    res.status(200).json(updatedNotification);
});

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private
export const deleteNotification = asyncHandler(async (req, res) => {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
        res.status(404);
        throw new Error('Notification not found');
    }

    if (notification.userId.toString() !== req.user.id) {
        res.status(401);
        throw new Error('User not authorized');
    }

    await notification.deleteOne();

    res.status(200).json({ id: req.params.id });
});
