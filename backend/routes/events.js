const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const Event = require('../models/Event');

// Get all events for a user
router.get('/', verifyToken, async (req, res) => {
    try {
        const events = await Event.find({ userId: req.user.uid }).sort({ createdAt: -1 });
        
        // Map _id to id so the frontend works perfectly without changes
        const formattedEvents = events.map(e => ({
            ...e.toObject(),
            id: e._id.toString()
        }));
        
        res.json(formattedEvents);
    } catch (error) {
        console.error('Error fetching events:', error);
        res.status(500).json({ error: 'Failed to fetch events' });
    }
});

// Create a new event
router.post('/', verifyToken, async (req, res) => {
    try {
        const newEvent = new Event({
            ...req.body,
            userId: req.user.uid
        });
        const savedEvent = await newEvent.save();
        
        res.status(201).json({ 
            ...savedEvent.toObject(), 
            id: savedEvent._id.toString() 
        });
    } catch (error) {
        console.error('Error creating event:', error);
        res.status(500).json({ error: 'Failed to create event' });
    }
});

// Update an existing event
router.put('/:id', verifyToken, async (req, res) => {
    try {
        const updatedEvent = await Event.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.uid },
            req.body,
            { new: true }
        );

        if (!updatedEvent) {
            return res.status(404).json({ error: 'Event not found' });
        }

        res.json({ 
            ...updatedEvent.toObject(), 
            id: updatedEvent._id.toString() 
        });
    } catch (error) {
        console.error('Error updating event:', error);
        res.status(500).json({ error: 'Failed to update event' });
    }
});

// Delete an event
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const deletedEvent = await Event.findOneAndDelete({ 
            _id: req.params.id, 
            userId: req.user.uid 
        });

        if (!deletedEvent) {
            return res.status(404).json({ error: 'Event not found' });
        }

        res.json({ message: 'Event deleted successfully' });
    } catch (error) {
        console.error('Error deleting event:', error);
        res.status(500).json({ error: 'Failed to delete event' });
    }
});

module.exports = router;