import express from 'express';
const router = express.Router();
import {
    getEvents,
    getEvent,
    createEvent,
    updateEvent,
    deleteEvent,
    getStats
} from '../controllers/eventController.js';
import { protect, authorize } from '../middleware/auth.js';

router.route('/stats').get(protect, getStats);

router.route('/')
    .get(protect, getEvents)
    .post(protect, authorize('Admin', 'Organizer'), createEvent);

router.route('/:id')
    .get(protect, getEvent)
    .put(protect, authorize('Admin', 'Organizer'), updateEvent)
    .delete(protect, authorize('Admin', 'Organizer'), deleteEvent);

export default router;
