import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import * as User from '../models/user.model.js';
import { ApiError } from '../utils/ApiError.js';
import { validateLogin, validateRegister } from '../utils/validators.js';

const SALT_ROUNDS = 10;

function createToken(userId) {
  return jwt.sign({}, config.jwtSecret, { subject: String(userId), expiresIn: config.jwtExpiresIn });
}

export async function register(req, res) {
  const { name, email, password, district } = validateRegister(req.body);

  if (await User.findByEmail(email)) {
    throw new ApiError(409, 'This email is already registered', { email: 'Already registered' });
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({ name, email, passwordHash, district });
  res.status(201).json({ user, token: createToken(user.id) });
}

export async function login(req, res) {
  const { email, password } = validateLogin(req.body);
  const found = await User.findByEmailWithHash(email);
  const passwordIsCorrect = found && (await bcrypt.compare(password, found.password_hash));

  // One message for both cases, so nobody can find out which emails are registered.
  if (!passwordIsCorrect) throw new ApiError(401, 'Wrong email or password');

  const { password_hash, ...user } = found;
  res.json({ user, token: createToken(user.id) });
}

export async function me(req, res) {
  const user = await User.findById(req.userId);
  if (!user) throw new ApiError(401, 'This account no longer exists');
  res.json(user);
}
