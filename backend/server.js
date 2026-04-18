const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const bodyParser = require('body-parser');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.json());

// Database connection with better error handling
if (process.env.MONGODB_URI) {
    mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('✅ MongoDB connected successfully'))
    .catch(err => {
        console.error('❌ MongoDB connection error:', err.message);
        console.log('⚠️  Running without MongoDB - API will store data in memory only');
    });
} else {
    console.log('⚠️  MONGODB_URI not found in .env - Running without database');
}

// Import routes with error handling
let journalRoutes;
let userRoutes;

try {
    journalRoutes = require('./routes/journals');
} catch (error) {
    console.error('❌ Failed to load journals routes:', error.message);
    // Create a dummy journals router
    journalRoutes = express.Router();
    journalRoutes.get('/', (req, res) => res.json({ error: 'Journals module not loaded' }));
    journalRoutes.post('/', (req, res) => res.json({ error: 'Journals module not loaded' }));
}

try {
    userRoutes = require('./routes/users');
} catch (error) {
    console.error('❌ Failed to load users routes:', error.message);
    // Create a dummy users router
    userRoutes = express.Router();
    userRoutes.get('/profile', (req, res) => res.json({ error: 'Users module not loaded' }));
    userRoutes.post('/initialize', (req, res) => res.json({ error: 'Users module not loaded' }));
}


// Add this below your existing journalRoutes and userRoutes try/catch blocks
let eventRoutes;
try {
    eventRoutes = require('./routes/events');
} catch (error) {
    console.error('❌ Failed to load events routes:', error.message);
    eventRoutes = express.Router();
    eventRoutes.all('*', (req, res) => res.json({ error: 'Events module not loaded' }));
}

// Add this line where your other app.use routes are located
app.use('/api/events', eventRoutes);




// Routes
app.use('/api/journals', journalRoutes);
app.use('/api/users', userRoutes);

// Test route for journals (no auth required for testing)
app.post('/api/test/journal', async (req, res) => {
    try {
        const { text, userId } = req.body;
        console.log('Test journal received:', { text, userId });
        
        // If MongoDB is connected, save it
        if (mongoose.connection.readyState === 1) {
            const Journal = require('./models/Journal');
            const journal = new Journal({
                userId: userId || 'test-user',
                text: text || 'Test journal entry',
                type: 'text',
                mood: 'neutral'
            });
            await journal.save();
            res.json({ success: true, message: 'Journal saved', id: journal._id });
        } else {
            // Just echo back the data
            res.json({ success: true, message: 'MongoDB not connected, data not saved', data: req.body });
        }
    } catch (error) {
        console.error('Test journal error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.status(200).json({ 
        status: 'OK', 
        message: 'Server is running',
        timestamp: new Date().toISOString(),
        mongodb: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
        firebase: process.env.FIREBASE_PROJECT_ID ? 'Configured' : 'Not configured'
    });
});

// Simple in-memory storage for testing
const memoryStore = {
    journals: [],
    users: []
};

// Memory-based routes for testing
app.get('/api/memory/journals', (req, res) => {
    res.json({ journals: memoryStore.journals });
});

app.post('/api/memory/journals', (req, res) => {
    const journal = {
        id: Date.now().toString(),
        ...req.body,
        createdAt: new Date().toISOString()
    };
    memoryStore.journals.push(journal);
    res.json({ success: true, journal });
});

// Test endpoint to check journal storage
app.get('/api/test/journal/:id', async (req, res) => {
  try {
    const journal = await Journal.findById(req.params.id);
    
    if (!journal) {
      return res.status(404).json({ error: 'Journal not found' });
    }
    
    res.json({
      success: true,
      journal: {
        id: journal._id,
        textLength: journal.text.length,
        textPreview: journal.text.substring(0, 200) + (journal.text.length > 200 ? '...' : ''),
        suggestionLength: journal.emotionAnalysis?.suggestion?.length || 0,
        suggestionPreview: journal.emotionAnalysis?.suggestion ? 
          (journal.emotionAnalysis.suggestion.substring(0, 200) + 
           (journal.emotionAnalysis.suggestion.length > 200 ? '...' : '')) : '',
        primaryEmotion: journal.emotionAnalysis?.primaryEmotion,
        secondaryEmotion: journal.emotionAnalysis?.secondaryEmotion,
        createdAt: journal.createdAt
      }
    });
  } catch (error) {
    console.error('Error fetching journal:', error);
    res.status(500).json({ error: 'Failed to fetch journal' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
    console.log(`📝 Test endpoint: POST http://localhost:${PORT}/api/test/journal`);
    console.log(`💾 Memory store: GET http://localhost:${PORT}/api/memory/journals`);
});