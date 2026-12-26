import * as Chat from '../models/chat.model.js';
import { findTopic } from '../services/chatTopic.js';
import { validateMessage } from '../utils/validators.js';

export async function list(req, res) {
  res.json(await Chat.findAll(req.userId));
}

export async function send(req, res) {
  const text = validateMessage(req.body);
  res.status(201).json(await Chat.create(req.userId, text, findTopic(text)));
}

export async function clear(req, res) {
  await Chat.removeAll(req.userId);
  res.status(204).end();
}
