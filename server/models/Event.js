import mongoose from 'mongoose';

const eventSchema = mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Please add a title'],
        },
        description: {
            type: String,
            required: [true, 'Please add a description'],
        },
        date: {
            type: Date,
            required: [true, 'Please add a date'],
        },
        time: {
            type: String,
            required: [true, 'Please add a time'],
        },
        venue: {
            type: String,
            required: [true, 'Please add a venue'],
        },
        type: {
            type: String,
            required: [true, 'Please add an event type'],
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        status: {
            type: String,
            enum: ['Upcoming', 'Ongoing', 'Completed', 'Cancelled'],
            default: 'Upcoming',
        }
    },
    {
        timestamps: true,
    }
);

const Event = mongoose.model('Event', eventSchema);
export default Event;
