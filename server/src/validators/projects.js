const { z } = require('./common');

exports.createProjectSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  description: z.string().trim().max(500).optional(),
});

exports.updateProjectSchema = exports.createProjectSchema
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: 'Provide at least one field to update' });

exports.addMemberSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
});
