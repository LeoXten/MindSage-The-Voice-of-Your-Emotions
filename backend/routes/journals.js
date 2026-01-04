const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');

// Import Journal model with error handling
let Journal;
try {
    Journal = require('../models/Journal');
} catch (error) {
    console.error('❌ Journal model not found:', error.message);
    Journal = null;
}

// Get all journals for a user
router.get('/', verifyToken, async (req, res) => {
    try {
        if (!Journal) {
            return res.status(500).json({ error: 'Journal model not available' });
        }
        
        const journals = await Journal.find({ userId: req.user.uid })
            .sort({ createdAt: -1 })
            .limit(50);
        res.json(journals);
    } catch (error) {
        console.error('Error fetching journals:', error);
        res.status(500).json({ error: 'Failed to fetch journals' });
    }
});


// Create a new journal entry
router.post('/', verifyToken, async (req, res) => {
    try {
        if (!Journal) {
            return res.status(500).json({ error: 'Journal model not available' });
        }
        
        const { text, mood, tags, type, emotionAnalysis } = req.body;
        
        // Validate required fields
        if (!text || text.trim().length === 0) {
            return res.status(400).json({ error: 'Journal text is required' });
        }

        if (text.length > 10000) {
            return res.status(400).json({ error: 'Journal text is too long (max 10,000 characters)' });
        }
        
        // Get top two emotions from emotionAnalysis if available
        let primaryEmotion = mood || 'neutral';
        let secondaryEmotion = '';
        let topTwoEmotions = [];
        
        if (emotionAnalysis && emotionAnalysis.emotions && emotionAnalysis.emotions.length >= 2) {
            // Sort emotions by percentage
            const sortedEmotions = [...emotionAnalysis.emotions].sort((a, b) => b.percentage - a.percentage);
            primaryEmotion = sortedEmotions[0]?.emotion || mood || 'neutral';
            secondaryEmotion = sortedEmotions[1]?.emotion || '';
            topTwoEmotions = sortedEmotions.slice(0, 2).map(e => ({
                emotion: e.emotion,
                percentage: e.percentage
            }));
        }

        // Prepare suggestion - ensure it's not too long
        let suggestion = '';
        if (emotionAnalysis && emotionAnalysis.suggestion) {
            suggestion = emotionAnalysis.suggestion;
            if (suggestion.length > 5000) {
                console.warn('Suggestion is very long, truncating to 5000 characters');
                suggestion = suggestion.substring(0, 5000);
            }
        }
        
        const journal = new Journal({
            userId: req.user.uid,
            text: text,  // Store full text
            mood: primaryEmotion.toLowerCase(),
            emotionAnalysis: {
                primaryEmotion: primaryEmotion.toLowerCase(),
                secondaryEmotion: secondaryEmotion.toLowerCase(),
                emotions: emotionAnalysis?.emotions || [],
                topTwoEmotions: topTwoEmotions,
                confidence: emotionAnalysis?.confidence || 0,
                suggestion: suggestion,  // Store full suggestion
                analyzedAt: new Date()
            },
            tags: tags || [],
            type: type || 'text'
        });

        // Log before saving
        console.log('📝 Saving journal to database:', {
            textLength: text.length,
            textPreview: text.length > 100 ? text.substring(0, 100) + '...' : text,
            suggestionLength: suggestion.length,
            suggestionPreview: suggestion.length > 100 ? suggestion.substring(0, 100) + '...' : suggestion
        });

        const savedJournal = await journal.save();
        
        // Log after saving
        console.log('✅ Journal saved successfully:', {
            id: savedJournal._id,
            storedTextLength: savedJournal.text.length,
            storedSuggestionLength: savedJournal.emotionAnalysis.suggestion.length,
            primaryEmotion: savedJournal.emotionAnalysis.primaryEmotion,
            secondaryEmotion: savedJournal.emotionAnalysis.secondaryEmotion
        });
        
        res.status(201).json(savedJournal);
    } catch (error) {
        console.error('❌ Error saving journal:', error);
        if (error.name === 'ValidationError') {
            return res.status(400).json({ error: error.message });
        }
        res.status(500).json({ error: 'Failed to save journal' });
    }
});


// Get a single journal
router.get('/:id', verifyToken, async (req, res) => {
    try {
        if (!Journal) {
            return res.status(500).json({ error: 'Journal model not available' });
        }
        
        const journal = await Journal.findOne({
            _id: req.params.id,
            userId: req.user.uid
        });

        if (!journal) {
            return res.status(404).json({ error: 'Journal not found' });
        }

        res.json(journal);
    } catch (error) {
        console.error('Error fetching journal:', error);
        res.status(500).json({ error: 'Failed to fetch journal' });
    }
});

// Update a journal entry
router.put('/:id', verifyToken, async (req, res) => {
    try {
        if (!Journal) {
            return res.status(500).json({ error: 'Journal model not available' });
        }
        
        const { text, mood, tags } = req.body;
        const journal = await Journal.findOne({
            _id: req.params.id,
            userId: req.user.uid
        });

        if (!journal) {
            return res.status(404).json({ error: 'Journal not found' });
        }

        journal.text = text || journal.text;
        journal.mood = mood || journal.mood;
        journal.tags = tags || journal.tags;
        journal.updatedAt = Date.now();

        const updatedJournal = await journal.save();
        res.json(updatedJournal);
    } catch (error) {
        console.error('Error updating journal:', error);
        res.status(500).json({ error: 'Failed to update journal' });
    }
});

// Delete a journal entry
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        if (!Journal) {
            return res.status(500).json({ error: 'Journal model not available' });
        }
        
        const journal = await Journal.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.uid
        });

        if (!journal) {
            return res.status(404).json({ error: 'Journal not found' });
        }

        res.json({ message: 'Journal deleted successfully' });
    } catch (error) {
        console.error('Error deleting journal:', error);
        res.status(500).json({ error: 'Failed to delete journal' });
    }
});

module.exports = router;