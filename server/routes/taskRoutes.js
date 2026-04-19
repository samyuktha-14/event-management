import express from 'express';
const router = express.Router({ mergeParams: true });
import {
    getTasks,
    createTask,
    updateTask,
    deleteTask,
} from '../controllers/taskController.js';
import { protect, authorize } from '../middleware/auth.js';

router.route('/')
    .get(protect, getTasks)
    .post(protect, authorize('Admin', 'Organizer'), createTask);

router.route('/:id')
    .put(protect, updateTask)
    .delete(protect, authorize('Admin', 'Organizer'), deleteTask);

export default router;
