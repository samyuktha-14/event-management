import mongoose from 'mongoose';

const notificationSchema = mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        message: {
            type: String,
            required: [true, 'Please add a message'],
        },
        type: {
            type: String,
            enum: ['EventReminder', 'RSVPUpdate', 'TaskAlert', 'System'],
            default: 'System',
        },
        referenceId: {
            type: mongoose.Schema.Types.ObjectId, // Could be eventId or taskId
        },
        read: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
