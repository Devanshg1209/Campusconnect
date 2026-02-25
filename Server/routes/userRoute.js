import express from 'express';
import { signupController, loginController, seeUserController, updateUserController} from '../controllers/userController.js';
import { protect } from '../middleware/protect.js';

const router = express.Router();

router.post('/signup', signupController);
router.post('/login', loginController);
router.get('/users/me', protect, seeUserController);
router.put('/users/me', protect, updateUserController);

export default router;