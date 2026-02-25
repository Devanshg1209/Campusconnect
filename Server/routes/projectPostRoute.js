import express from 'express';
import { getProjectController, postProjectController, projectPageController, updateProjectController, deleteProjectController } from '../controllers/projectPostController.js';
import {protect} from '../middleware/protect.js';

const router = express.Router();

router.get('/projects', getProjectController);
router.post('/project', protect, postProjectController);
router.get('/projects/:id', protect, projectPageController);
router.put('/projects/:id', protect, updateProjectController);
router.delete('/project/:id', protect, deleteProjectController);

export default router;

