import mongoose from 'mongoose';
import config from './config.js';
import app from './app.js';

async function start() {
  try {
    await mongoose.connect(config.mongoUri);
    console.log('Connected to MongoDB');

    app.listen(config.port, '0.0.0.0', () => {
      console.log(`API listening on 0.0.0.0:${config.port} (${config.nodeEnv})`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
