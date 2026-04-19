import asyncHandler from 'express-async-handler';
import Task from '../models/Task.js';
import Event from '../models/Event.js';

// @desc    Get all tasks for an event
// @route   GET /api/events/:eventId/tasks
// @access  Private
export const getTasks = asyncHandler(async (req, res) => {
    const tasks = await Task.find({ eventId: req.params.eventId }).populate('assignedTo', 'name email');
    res.status(200).json(tasks);
});

// @desc    Create a new task
// @route   POST /api/events/:eventId/tasks
// @access  Private
export const createTask = asyncHandler(async (req, res) => {
    const { title, description, assignedTo, priority, deadline, assignedPersonName, contactDetails, budget } = req.body;
    const eventId = req.params.eventId;

    if (!title) {
        res.status(400);
        throw new Error('Please add a task title');
    }

    const event = await Event.findById(eventId);
    if (!event) {
        res.status(404);
        throw new Error('Event not found');
    }

    const task = await Task.create({
        eventId,
        title,
        description,
        assignedTo: assignedTo || null,
        priority: priority || 'Medium',
        deadline,
        assignedPersonName,
        contactDetails,
        budget,
        status: 'Pending',
    });

    if (assignedTo) {
        req.io.emit('notification', { message: `You have been assigned a new task: ${title}`, userId: assignedTo });
    }

    const populatedTask = await Task.findById(task._id).populate('assignedTo', 'name email');

    res.status(201).json(populatedTask);
});

// @desc    Update a task status/details
// @route   PUT /api/tasks/:id
// @access  Private
export const updateTask = asyncHandler(async (req, res) => {
    const task = await Task.findById(req.params.id);

    if (!task) {
        res.status(404);
        throw new Error('Task not found');
    }

    const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
    }).populate('assignedTo', 'name email');

    if (req.body.status && task.status !== req.body.status && updatedTask.assignedTo) {
        req.io.emit('notification', { message: `Task '${task.title}' status updated to ${req.body.status}`, userId: updatedTask.assignedTo._id });
    }

    res.status(200).json(updatedTask);
});

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
export const deleteTask = asyncHandler(async (req, res) => {
    const task = await Task.findById(req.params.id);

    if (!task) {
        res.status(404);
        throw new Error('Task not found');
    }

    await task.deleteOne();

    res.status(200).json({ id: req.params.id });
});
