import express from 'express';
const router = express.Router();
import {
    getNotifications,
    markAsRead,
    deleteNotification,
} from '../controllers/notificationController.js';
import { protect } from '../middleware/auth.js';

router.route('/')
    .get(protect, getNotifications);

router.route('/:id/read')
    .put(protect, markAsRead);

router.route('/:id')
    .delete(protect, deleteNotification);

export default router;
