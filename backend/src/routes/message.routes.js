import { Router } from 'express';
import { fetchMessages, sendMessage } from '../controllers/message.controller.js';

const router = Router();

router.route('/').get(fetchMessages).post(sendMessage);

export default router;

