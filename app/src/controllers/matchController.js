import { sequelize, Match, MatchEvent } from "../models/index.js";

export const reportMatch = async (req, res) => {
  const { id } = req.params;
  const { localGoals, awayGoals, events } = req.body;
  try {
    const match = await Match.findByPk(id);
    if (!match) return res.status(404).json({ error: "Partido no existe" });
    if (match.status === "PLAYED")
      return res.status(400).json({ error: "Partido ya registrado" });

    // Validación de permiso: debe ser admin o jugador involucrado
    const userId = req.user.id;
    const role = req.user.role;
    if (role !== "ADMIN") {
      const competitorIds = [
        match.local_competitor_id,
        match.away_competitor_id,
      ];
      // validamos si user_id pertenece al torneo_competitor
      const [[rows]] = await sequelize.query(
        `
SELECT tc.id FROM tournament_competitors tc WHERE tc.user_id=? AND tc.id IN (?,?)
`,
        { replacements: [userId, ...competitorIds] }
      );
      if (!rows)
        return res
          .status(403)
          .json({ error: "Solo jugadores o admin pueden reportar" });
    }

    await sequelize.transaction(async (trx) => {
      match.local_goals = Number(localGoals) || 0;
      match.away_goals = Number(awayGoals) || 0;
      match.status = "PLAYED";
      await match.save({ transaction: trx });
      for (const ev of events || []) {
        await MatchEvent.create(
          {
            match_id: match.id,
            competitor_id: ev.competitorId,
            event_type: ev.type,
            minute_mark: ev.minute ?? null,
          },
          { transaction: trx }
        );
      }
    });

    res.json({ message: "Partido registrado" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

export const startMatch = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id; // del JWT

  try {
    const match = await Match.findByPk(id);
    if (!match) return res.status(404).json({ error: "Partido no existe" });
    if (match.status === "PLAYED")
      return res.status(400).json({ error: "Partido ya jugado" });

    // ¿Es jugador válido?
    if (![match.local_competitor_id, match.away_competitor_id].includes(userId))
      return res.status(403).json({ error: "No eres parte de este partido" });

    // Si está pendiente → pasa a WAITING
    if (match.status === "PENDING") {
      match.status = "WAITING";
      match.player_ready = userId;
      await match.save();
      return res.json({ message: "Esperando al otro jugador", match });
    }

    // Si ya hay alguien esperando
    if (match.status === "WAITING" && match.player_ready !== userId) {
      match.status = "ONGOING";
      await match.save();
      return res.json({ message: "Partido iniciado", match });
    }

    res.status(400).json({ error: "Acción inválida" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};