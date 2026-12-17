const { z, objectId } = require('./common');
const { SEVERITIES, STATUSES } = require('../models/Issue');

const severity = z.enum(SEVERITIES);
const status = z.enum(STATUSES);

exports.createIssueSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(140),
  description: z.string().trim().max(4000).optional(),
  severity: severity.optional(),
  assignee: objectId.nullable().optional(),
});

exports.updateIssueSchema = exports.createIssueSchema
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: 'Provide at least one field to update' });

exports.statusSchema = z.object({ status });

exports.listIssuesQuerySchema = z.object({
  status: status.optional(),
  severity: severity.optional(),
  assignee: objectId.optional(),
  q: z.string().trim().max(100).optional(),
});
