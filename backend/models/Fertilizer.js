const mongoose = require('mongoose');

const fertilizerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  cropName: { type: String, required: true },
  fertilizerName: { type: String, required: true },
  quantity: { type: Number, required: true },
  unit: { type: String, default: 'kg' },
  cost: { type: Number, default: 0 },
  dateUsed: { type: Date, required: true },
  notes: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Fertilizer', fertilizerSchema);
