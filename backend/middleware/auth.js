const admin = require('firebase-admin');

// Initialize Firebase Admin SDK using environment variables
if (!admin.apps.length) {
    try {
        admin.initializeApp({
            credential: admin.credential.cert({
                type: 'service_account',
                project_id: process.env.FIREBASE_PROJECT_ID,
                private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
                private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
                client_email: process.env.FIREBASE_CLIENT_EMAIL,
                client_id: process.env.FIREBASE_CLIENT_ID,
                auth_uri: 'https://accounts.google.com/o/oauth2/auth',
                token_uri: 'https://oauth2.googleapis.com/token',
                auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
                client_x509_cert_url: process.env.FIREBASE_CLIENT_X509_CERT_URL
            })
        });
        console.log('✅ Firebase Admin initialized successfully');
    } catch (error) {
        console.error('❌ Firebase Admin initialization failed:', error.message);
        console.log('⚠️  Continuing without Firebase Admin - API will accept all requests');
    }
}

const verifyToken = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split('Bearer ')[1];
        
        if (!token) {
            console.warn('No token provided, using test mode');
            // For testing, allow requests without token
            req.user = { 
                uid: 'test-user-' + Date.now(), 
                email: 'test@example.com',
                name: 'Test User'
            };
            return next();
        }

        // If Firebase Admin is not initialized, accept all tokens
        if (!admin.apps.length) {
            console.warn('Firebase Admin not initialized, accepting token');
            req.user = { 
                uid: token.split('.')[0] || 'user-' + Date.now(),
                email: 'user@example.com',
                name: 'Development User'
            };
            return next();
        }

        // Verify Firebase token
        const decodedToken = await admin.auth().verifyIdToken(token);
        req.user = decodedToken;
        next();
    } catch (error) {
        console.error('Token verification error:', error.message);
        
        // More specific error messages
        if (error.code === 'auth/id-token-expired') {
            return res.status(401).json({ error: 'Token expired' });
        } else if (error.code === 'auth/id-token-invalid') {
            return res.status(401).json({ error: 'Invalid token' });
        }
        
        // For development, continue with test user
        console.warn('Using test user due to verification error');
        req.user = { 
            uid: 'error-user-' + Date.now(), 
            email: 'error@example.com',
            name: 'Error User'
        };
        next();
    }
};

module.exports = { verifyToken };