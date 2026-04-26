import mongoose from 'mongoose';

const guestSchema = mongoose.Schema(
    {
        eventId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'Event',
        },
        name: {
            type: String,
            required: [true, 'Please add a name'],
        },
        email: {
            type: String,
            required: [true, 'Please add an email'],
        },
        rsvpStatus: {
            type: String,
            enum: ['Pending', 'Accepted', 'Declined'],
            default: 'Pending',
        },
        type: {
            type: String,
            enum: ['Regular', 'VIP', 'Speaker', 'Organizer'],
            default: 'Regular',
        },
        invitationToken: {
            type: String,
            unique: true,
        },
    },
    {
        timestamps: true,
    }
);

guestSchema.index({ eventId: 1, email: 1 }, { unique: true });

const Guest = mongoose.model('Guest', guestSchema);
export default Guest;
