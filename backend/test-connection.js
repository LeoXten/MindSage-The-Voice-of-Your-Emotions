// backend/test-connection.js
const mongoose = require('mongoose');
require('dotenv').config();

console.log('Testing MongoDB connection...');
console.log('Connection string (hidden password):', 
    process.env.MONGODB_URI ? 
    process.env.MONGODB_URI.replace(/:[^:]*@/, ':****@') : 
    'Missing'
);

mongoose.connect(process.env.MONGODB_URI)
.then(async () => {
    console.log('✅ MongoDB connected successfully!');
    
    // Test list databases
    const adminDb = mongoose.connection.db.admin();
    const result = await adminDb.listDatabases();
    console.log('📊 Available databases:');
    result.databases.forEach(db => console.log(`  - ${db.name}`));
    
    process.exit(0);
})
.catch(err => {
    console.error('❌ MongoDB connection failed:', err.message);
    console.log('💡 Troubleshooting tips:');
    console.log('1. Check if your IP is whitelisted in MongoDB Atlas');
    console.log('2. Verify username/password in connection string');
    console.log('3. Try using standard connection string (non-SRV)');
    console.log('4. Check network/firewall settings');
    process.exit(1);
});