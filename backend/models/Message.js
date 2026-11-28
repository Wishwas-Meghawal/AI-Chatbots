const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
      required: [true, 'Conversation ID is required for a message'],
      index: true,
    },
    sender: {
      type: String,
      enum: ['user', 'ai', 'system'],
      required: [true, 'Sender must be user, ai, or system'],
    },
    content: {
      type: String,
      required: [true, 'Message content cannot be empty'],
      trim: true,
    },
    feedback: {
      rating: {
        type: Number,
        min: 1,
        max: 5,
        default: null,
      },
      comment: {
        type: String,
        default: '',
        trim: true,
      },
    },
    metadata: {
      botType: {
        type: String,
        default: 'assistant',
      },
      model: {
        type: String,
        default: '',
      },
      tokens: {
        type: Number,
        default: 0,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Index to retrieve conversation messages in chronological order quickly
MessageSchema.index({ conversationId: 1, createdAt: 1 });

module.exports = mongoose.model('Message', MessageSchema);
