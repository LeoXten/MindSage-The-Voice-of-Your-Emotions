const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { verifyToken } = require('../middleware/auth');

// Initialize/Get user profile
router.post('/initialize', verifyToken, async (req, res) => {
    try {
        const { uid, email, displayName, provider } = req.body;
        
        // Check if user already exists
        let user = await User.findOne({ uid });
        
        if (!user) {
            // Create new user
            user = new User({
                uid,
                email,
                displayName: displayName || email.split('@')[0],
                provider: provider || 'password'
            });
            
            await user.save();
            console.log('New user created in MongoDB:', { uid, email });
        } else {
            console.log('User already exists in MongoDB:', { uid, email });
        }
        
        res.status(200).json({
            success: true,
            user: {
                uid: user.uid,
                email: user.email,
                displayName: user.displayName,
                journalCount: user.journalCount,
                createdAt: user.createdAt
            }
        });
    } catch (error) {
        console.error('Error initializing user:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to initialize user profile' 
        });
    }
});

// Get user profile
router.get('/profile', verifyToken, async (req, res) => {
    try {
        const user = await User.findOne({ uid: req.user.uid });
        
        if (!user) {
            return res.status(404).json({ 
                success: false, 
                error: 'User profile not found' 
            });
        }
        
        res.status(200).json({
            success: true,
            user: {
                uid: user.uid,
                email: user.email,
                displayName: user.displayName,
                journalCount: user.journalCount,
                lastJournalDate: user.lastJournalDate,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt
            }
        });
    } catch (error) {
        console.error('Error fetching user profile:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to fetch user profile' 
        });
    }
});

module.exports = router;