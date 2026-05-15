const mongoose = require('mongoose');

const marketSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  cropName: { type: String, required: true },
  pricePerKg: { type: Number, required: true },
  marketName: { type: String, required: true },
  location: { type: String, default: '' },
  updatedDate: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Market', marketSchema);
