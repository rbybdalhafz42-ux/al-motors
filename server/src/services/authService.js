import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export async function loginAdmin({ email, password }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const configuredEmail = ENV.ADMIN_EMAIL.trim().toLowerCase();

  if (normalizedEmail !== configuredEmail) {
    throw new AppError('البريد الإلكتروني أو كلمة المرور غير صحيحة.', {
      statusCode: 401,
      code: 'AUTH_INVALID_CREDENTIALS',
    });
  }

  let isMatch = false;
  if (ENV.ADMIN_PASSWORD_HASH) {
    isMatch = await bcrypt.compare(password, ENV.ADMIN_PASSWORD_HASH);
  } else if (ENV.ADMIN_PASSWORD) {
    isMatch = password === ENV.ADMIN_PASSWORD;
  }

  if (!isMatch) {
    throw new AppError('البريد الإلكتروني أو كلمة المرور غير صحيحة.', {
      statusCode: 401,
      code: 'AUTH_INVALID_CREDENTIALS',
    });
  }

  const user = {
    id: 'admin-1',
    name: ENV.ADMIN_NAME,
    email: configuredEmail,
    role: 'admin',
  };

  const token = jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: 'admin',
    },
    ENV.JWT_SECRET,
    { expiresIn: ENV.JWT_EXPIRES_IN }
  );

  return { token, user };
}
