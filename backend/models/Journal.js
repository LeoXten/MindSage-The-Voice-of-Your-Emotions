const mongoose = require('mongoose');
const User = require('./User');

const journalSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        index: true
    },
    text: {
        type: String,
        required: true,
        validate: {
            validator: function(v) {
                return v.length > 0;
            },
            message: 'Journal text cannot be empty'
        }
    },
    type: {
        type: String,
        enum: ['text', 'audio', 'video'],
        default: 'text'
    },
    mood: {
        type: String,
        default: 'neutral'
    },
    // Store emotion analysis data
    emotionAnalysis: {
        primaryEmotion: {
            type: String,
            default: 'neutral'
        },
        secondaryEmotion: {
            type: String,
            default: ''
        },
        emotions: [{
            emotion: String,
            percentage: Number,
            score: Number
        }],
        topTwoEmotions: [{
            emotion: String,
            percentage: Number
        }],
        confidence: Number,
        suggestion: {
            type: String,
            default: '',
            validate: {
                validator: function(v) {
                    return v.length <= 10000; // Max 10k characters for suggestion
                },
                message: 'Suggestion is too long'
            }
        },
        analyzedAt: {
            type: Date,
            default: Date.now
        }
    },
    tags: [{
        type: String
    }],
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update the updatedAt timestamp on save
journalSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

// Update user's journal count when a journal is saved
journalSchema.post('save', async function(doc) {
    try {
        await User.findOneAndUpdate(
            { uid: doc.userId },
            { 
                $inc: { journalCount: 1 },
                $set: { lastJournalDate: doc.createdAt }
            }
        );
    } catch (error) {
        console.error('Error updating user stats:', error);
    }
});

// Update user's journal count when a journal is deleted
journalSchema.post('findOneAndDelete', async function(doc) {
    try {
        if (doc) {
            await User.findOneAndUpdate(
                { uid: doc.userId },
                { $inc: { journalCount: -1 } }
            );
        }
    } catch (error) {
        console.error('Error updating user stats on delete:', error);
    }
});

module.exports = mongoose.model('Journal', journalSchema);