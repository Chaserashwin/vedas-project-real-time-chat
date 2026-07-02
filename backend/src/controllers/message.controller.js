import { createMessage, getMessages } from '../services/message.service.js';
import { broadcastMessage } from '../sockets/broadcast.js';
import asyncHandler from '../utils/asyncHandler.js';

export const sendMessage = asyncHandler(async (req, res) => {
  const message = await createMessage(req.body);
  const io = req.app.get('io');

  if (io) {
    broadcastMessage(io, message);
  }

  res.status(201).json({
    success: true,
    data: message
  });
});

export const fetchMessages = asyncHandler(async (req, res) => {
  const messages = await getMessages(req.query);

  res.status(200).json({
    success: true,
    count: messages.length,
    data: messages
  });
});

