const mongoose = require('mongoose');

const webhookDataSchema = new mongoose.Schema({
  payload: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  headers: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  metadata: {
    ip: {
      type: String,
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    source: {
      type: String,
      default: 'phonepe',
      enum: ['phonepe'],
    },
    url: String,
    method: String,
  },
}, {
  timestamps: true, // Adds createdAt and updatedAt fields
  collection: 'webhook_data',
});

// Indexes for better query performance
webhookDataSchema.index({ createdAt: -1 });
webhookDataSchema.index({ 'metadata.source': 1 });
webhookDataSchema.index({ 'metadata.ip': 1 });

// Compound index for common queries
webhookDataSchema.index({ 'metadata.source': 1, createdAt: -1 });

// Prevent saving sensitive data in logs
webhookDataSchema.methods.toJSON = function() {
  const obj = this.toObject();
  // Remove sensitive headers if needed
  if (obj.headers && obj.headers.authorization) {
    delete obj.headers.authorization;
  }
  return obj;
};

module.exports = mongoose.model('WebhookData', webhookDataSchema);
