import { Router } from 'express';
import { authRequired, requireAdmin } from '../middleware/auth.js';
import { createTournament, addCompetitor, generateFixture, listMatches } from '../controllers/tournamentController.js';

const router = Router();

/**
 * @openapi
 * /tournaments:
 *   post:
 *     summary: Crear torneo
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               rounds:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Torneo creado
 */
router.post('/', authRequired, requireAdmin, createTournament);

/**
 * @openapi
 * /tournaments/{id}/competitors:
 *   post:
 *     summary: Añadir competidor a un torneo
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
 *               user_id:
 *                 type: integer
 *               nickname:
 *                 type: string
 *     responses:
 *       201:
 *         description: Competidor añadido
 */
router.post('/:id/competitors', authRequired, requireAdmin, addCompetitor);

/**
 * @openapi
 * /tournaments/{id}/fixture:generate:
 *   post:
 *     summary: Generar fixture round-robin
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Fixture generado
 */
router.post('/:id/fixture:generate', authRequired, requireAdmin, generateFixture);

/**
 * @openapi
 * /tournaments/{id}/matches:
 *   get:
 *     summary: Listar partidos de un torneo
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Lista de partidos
 */
router.get('/:id/matches', authRequired, listMatches);

export default router;
