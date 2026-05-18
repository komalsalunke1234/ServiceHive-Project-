import { Router } from 'express';
import { createLead, listLeads, getLead, updateLead, deleteLead, exportLeadsCSV, stats, charts, assignLead, addLeadNote, listLeadNotes, scheduleFollowUp } from '../controllers/leadController';
import { requireAuth } from '../middleware/auth';
import { createLeadValidator, updateLeadValidator, assignLeadValidator, addLeadNoteValidator } from '../validators/leadValidators';
import { handleValidationErrors } from '../middleware/validate';
import { requireRole } from '../middleware/requireRole';

const router = Router();

router.use(requireAuth);
router.get('/stats', stats);
router.get('/charts', charts);

router.get('/', listLeads);
router.post('/', createLeadValidator, handleValidationErrors, createLead);
router.get('/export', exportLeadsCSV);
router.get('/:id/notes', listLeadNotes);
router.post('/:id/notes', addLeadNoteValidator, handleValidationErrors, addLeadNote);
router.put('/:id/assign', requireRole('admin'), assignLeadValidator, handleValidationErrors, assignLead);
router.post('/:id/followups', scheduleFollowUp);
router.get('/:id', getLead);
router.put('/:id', updateLeadValidator, handleValidationErrors, updateLead);
router.delete('/:id', requireRole('admin'), deleteLead);

export default router;
