import {
  sequelize,
  Tournament,
  TournamentCompetitor,
  User,
  Match,
} from "../models/index.js";
import { generateRoundRobin } from "../utils/fixture.js";

export const createTournament = async (req, res) => {
  try {
    const { name, description, start_date, rounds } = req.body;
    const t = await Tournament.create({
      name,
      description,
      start_date,
      rounds: rounds || 1,
    });
    res.status(201).json(t);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

export const addCompetitor = async (req, res) => {
  try {
    const { id } = req.params; // tournamentId
    const { user_id, nickname } = req.body;
    const exists = await TournamentCompetitor.findOne({
      where: { tournament_id: id, user_id },
    });
    if (exists) return res.status(400).json({ error: "Usuario ya inscrito" });
    const tc = await TournamentCompetitor.create({
      tournament_id: id,
      user_id,
      nickname,
    });
    res.status(201).json(tc);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

export const generateFixture = async (req, res) => {
  const { id } = req.params; // tournamentId
  try {
    const t = await Tournament.findByPk(id);
    if (!t) return res.status(404).json({ error: "Torneo no existe" });
    const competitors = await TournamentCompetitor.findAll({
      where: { tournament_id: id },
      order: [["id", "ASC"]],
    });
    const ids = competitors.map((c) => c.id);
    if (ids.length < 2)
      return res
        .status(400)
        .json({ error: "Se requieren al menos 2 competidores" });

    const jornadas = generateRoundRobin(ids, t.rounds || 1); // [[ [home,away], ...], ...]

    await sequelize.transaction(async (trx) => {
      for (let r = 0; r < jornadas.length; r++) {
        const partidos = jornadas[r];
        for (const [home, away] of partidos) {
          await Match.create(
            {
              tournament_id: Number(id),
              match_day: r + 1,
              local_competitor_id: home,
              away_competitor_id: away,
            },
            { transaction: trx }
          );
        }
      }
    });

    res.json({ message: "Fixture generado", rounds: jornadas.length });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

export const listMatches = async (req, res) => {
  const { id } = req.params; // tournamentId
  const { matchDay } = req.query;
  try {
    const where = { tournament_id: id };
    if (matchDay) where.match_day = Number(matchDay);
    const rows = await Match.findAll({
      where,
      order: [
        ["match_day", "ASC"],
        ["id", "ASC"],
      ],
    });
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

// ==========================
// Nuevo método: iniciar torneo
// ==========================
export const startTournament = async (req, res) => {
  const { id } = req.params;
  try {
    const t = await Tournament.findByPk(id);
    if (!t) return res.status(404).json({ error: "Torneo no existe" });

    if (t.status === "ONGOING")
      return res.status(400).json({ error: "Torneo ya está en curso" });
    if (t.status === "FINISHED")
      return res.status(400).json({ error: "Torneo ya finalizado" });

    const competitors = await TournamentCompetitor.findAll({
      where: { tournament_id: id },
      order: [["id", "ASC"]],
    });
    const ids = competitors.map((c) => c.id);

    if (ids.length < 2) {
      return res
        .status(400)
        .json({ error: "Se requieren al menos 2 competidores" });
    }

    // Generar fixture round-robin
    const jornadas = generateRoundRobin(ids, t.rounds || 1);

    await sequelize.transaction(async (trx) => {
      // Crear partidos
      for (let r = 0; r < jornadas.length; r++) {
        const partidos = jornadas[r];
        for (const [home, away] of partidos) {
          await Match.create(
            {
              tournament_id: Number(id),
              match_day: r + 1,
              local_competitor_id: home,
              away_competitor_id: away,
              status: "PENDING",
            },
            { transaction: trx }
          );
        }
      }

      // Actualizar torneo a ONGOING
      t.status = "ONGOING";
      await t.save({ transaction: trx });
    });

    res.json({ message: "✅ Torneo iniciado", rounds: jornadas.length });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

