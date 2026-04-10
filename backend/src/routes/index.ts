import { Router } from 'express';
import candidateRoutes from './candidateRoutes';

const router = Router();

router.use('/candidates', candidateRoutes);

export default router;
