const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/crops', require('./routes/crops'));
app.use('/api/expenses', require('./routes/expenses'));
app.use('/api/fertilizers', require('./routes/fertilizers'));
app.use('/api/market', require('./routes/market'));
app.use('/api/dashboard', require('./routes/dashboard'));

// DB + start
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/farmportal';
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(process.env.PORT || 5000, () =>
      console.log(`Server running on port ${process.env.PORT || 5000}`)
    );
  })
  .catch(err => console.error('MongoDB connection error:', err));
