import express from 'express';
import {applyApplicationController, getAllApplicationsController, updateApplicationStatusController, withdrawApplicationController} from '../controllers/applicationController.js';
import { protect } from '../middleware/protect.js';

const router = express.Router();

router.post('/projects/:id/apply', protect, applyApplicationController);
router.get('/projects/:id/applications', protect, getAllApplicationsController);
router.put('/applications/:id', protect, updateApplicationStatusController);
router.delete('/application/:id', protect, withdrawApplicationController);

export default router;