import { Router } from 'express';
import { authRequired } from '../middleware/auth.js';
import { reportMatch } from '../controllers/matchController.js';

const router = Router();

/**
 * @openapi
 * /matches/{id}/report:
 *   post:
 *     summary: Reportar resultado de un partido
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               localGoals:
 *                 type: integer
 *               awayGoals:
 *                 type: integer
 *               events:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     competitorId:
 *                       type: integer
 *                     type:
 *                       type: string
 *                       enum: [GOAL, YELLOW, RED, SECOND_YELLOW]
 *                     minute:
 *                       type: integer
 *     responses:
 *       200:
 *         description: Partido reportado
 */
router.post('/:id/report', authRequired, reportMatch);

export default router;
