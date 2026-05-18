import { body } from 'express-validator';

export const createLeadValidator = [
  body('name').isString().notEmpty().withMessage('Name required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('phone').optional().isString(),
  body('company').optional().isString(),
  body('source').isIn(['Website', 'Instagram', 'Referral', 'Cold Call', 'LinkedIn', 'Email', 'Other']).withMessage('Invalid source'),
  body('priority').optional().isIn(['Low', 'Medium', 'High']).withMessage('Invalid priority'),
  body('status').optional().isIn(['New', 'Contacted', 'Interested', 'Negotiation', 'Converted', 'Lost']).withMessage('Invalid status'),
  body('followUpDate').optional().isISO8601().toDate(),
  body('notes').optional().isString()
];

export const updateLeadValidator = [
  body('name').optional().isString(),
  body('email').optional().isEmail(),
  body('phone').optional().isString(),
  body('company').optional().isString(),
  body('source').optional().isIn(['Website', 'Instagram', 'Referral', 'Cold Call', 'LinkedIn', 'Email', 'Other']),
  body('priority').optional().isIn(['Low', 'Medium', 'High']),
  body('status').optional().isIn(['New', 'Contacted', 'Interested', 'Negotiation', 'Converted', 'Lost']),
  body('followUpDate').optional().isISO8601().toDate(),
  body('notes').optional().isString()
];

export const assignLeadValidator = [
  body('assignedTo').isString().notEmpty().withMessage('assignedTo required')
];

export const addLeadNoteValidator = [
  body('message').isString().notEmpty().withMessage('Note message required'),
  body('type').optional().isIn(['note', 'call', 'meeting', 'email'])
];
