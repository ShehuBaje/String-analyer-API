const mongoose = require('mongoose');

const StringSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  value: { type: String, required: true },
  properties: {
    length: { type: Number, required: true },
    is_palindrome: { type: Boolean, required: true },
    unique_characters: { type: Number, required: true },
    word_count: { type: Number, required: true },
    sha256_hash: { type: String, required: true },
    character_frequency_map: { type: mongoose.Schema.Types.Mixed, required: true }
  },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('StringRecord', StringSchema);