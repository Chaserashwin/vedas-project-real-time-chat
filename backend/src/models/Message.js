import mongoose from 'mongoose';

const MessageSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 32
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },
    timestamp: {
      type: Date,
      default: Date.now,
      required: true
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

MessageSchema.index({ timestamp: -1 });

const Message = mongoose.model('Message', MessageSchema);

export default Message;

