import { Router } from 'express';
import { authRequired } from '../middleware/auth.js';
import { getStandings } from '../controllers/standingsController.js';

const router = Router();

/**
 * @openapi
 * /standings/{tournamentId}:
 *   get:
 *     summary: Obtener tabla de posiciones de un torneo
 *     parameters:
 *       - in: path
 *         name: tournamentId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Tabla de posiciones
 */
router.get('/:tournamentId', authRequired, getStandings);

export default router;
