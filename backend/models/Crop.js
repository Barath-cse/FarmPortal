const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  cropName: { type: String, required: true },
  cropType: { type: String, default: '' },
  season: { type: String, required: true },
  landArea: { type: Number, required: true },
  plantingDate: { type: Date, required: true },
  harvestDate: { type: Date },
  expectedYield: { type: Number, default: 0 },
  status: { type: String, enum: ['planted', 'growing', 'harvested', 'failed'], default: 'planted' }
}, { timestamps: true });

module.exports = mongoose.model('Crop', cropSchema);
