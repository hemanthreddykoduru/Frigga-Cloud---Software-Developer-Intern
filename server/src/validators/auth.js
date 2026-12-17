const { z } = require('./common');

const email = z.string().trim().toLowerCase().email('Enter a valid email address');

exports.registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80),
  email,
  password: z.string().min(8, 'Password must be at least 8 characters').max(72),
});

exports.loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});
