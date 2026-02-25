import express from 'express';
import { postLostFoundController, getAllLostFoundController, lostfoundDetailController, updateLostFoundController, resolveLostFoundController, deleteLostFoundController } from '../controllers/lostfoundController.js';
import { protect } from '../middleware/protect.js';

const router = express.Router();

router.post('/lostitems', protect, postLostFoundController); 
router.get('/lostitems', protect, getAllLostFoundController);
router.get('/lostitems/:id', protect, lostfoundDetailController);
router.put('/lostitems/:id' , protect, updateLostFoundController);
router.put('/lostitems/:id/resolve', protect, resolveLostFoundController);
router.delete('/lostitems/:id', protect, deleteLostFoundController); 

export default router;