import express from 'express';
const router = express.Router({ mergeParams: true });
import {
    getGuests,
    addGuest,
    addGuestsBulk,
    updateGuest,
    deleteGuest,
} from '../controllers/guestController.js';
import { protect, authorize } from '../middleware/auth.js';

router.route('/')
    .get(protect, getGuests)
    .post(protect, authorize('Admin', 'Organizer'), addGuest);

router.route('/bulk')
    .post(protect, authorize('Admin', 'Organizer'), addGuestsBulk);

router.route('/:id')
    .put(protect, authorize('Admin', 'Organizer'), updateGuest)
    .delete(protect, authorize('Admin', 'Organizer'), deleteGuest);

export default router;
