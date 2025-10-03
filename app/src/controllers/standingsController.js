import { sequelize } from "../models/index.js";

export const getStandings = async (req, res) => {
  const { tournamentId } = req.params;
  try {
    // Consulta con desempates: Pts DESC, GD DESC, GF DESC, FairPlay ASC
    const [rows] = await sequelize.query(
      `
SELECT
tc.id AS competitorId,
COALESCE(tc.nickname, u.display_name) AS name,
SUM(CASE WHEN m.status='PLAYED' THEN 1 ELSE 0 END) AS pj,
SUM(CASE WHEN m.status='PLAYED' AND (
(m.local_competitor_id=tc.id AND m.local_goals>m.away_goals) OR
(m.away_competitor_id=tc.id AND m.away_goals>m.local_goals)) THEN 1 ELSE 0 END) AS pg,
SUM(CASE WHEN m.status='PLAYED' AND m.local_goals=m.away_goals THEN 1 ELSE 0 END) AS pe,
SUM(CASE WHEN m.status='PLAYED' AND (
(m.local_competitor_id=tc.id AND m.local_goals<m.away_goals) OR
(m.away_competitor_id=tc.id AND m.away_goals<m.local_goals)) THEN 1 ELSE 0 END) AS pp,
SUM(CASE WHEN m.status='PLAYED' THEN
CASE
WHEN (m.local_competitor_id=tc.id AND m.local_goals>m.away_goals) OR
(m.away_competitor_id=tc.id AND m.away_goals>m.local_goals) THEN 3
WHEN m.local_goals=m.away_goals THEN 1
ELSE 0
END
ELSE 0 END) AS pts,
SUM(CASE WHEN m.local_competitor_id=tc.id THEN m.local_goals WHEN m.away_competitor_id=tc.id THEN m.away_goals ELSE 0 END) AS gf,
SUM(CASE WHEN m.local_competitor_id=tc.id THEN m.away_goals WHEN m.away_competitor_id=tc.id THEN m.local_goals ELSE 0 END) AS ga,
(SUM(CASE WHEN m.local_competitor_id=tc.id THEN m.local_goals WHEN m.away_competitor_id=tc.id THEN m.away_goals ELSE 0 END)
-SUM(CASE WHEN m.local_competitor_id=tc.id THEN m.away_goals WHEN m.away_competitor_id=tc.id THEN m.local_goals ELSE 0 END)) AS gd,
COALESCE(fp.fair_play,0) AS fair_play
FROM tournament_competitors tc
JOIN users u ON u.id=tc.user_id
JOIN matches m ON m.tournament_id=tc.tournament_id AND (m.local_competitor_id=tc.id OR m.away_competitor_id=tc.id)
LEFT JOIN (
SELECT me.competitor_id,
SUM(CASE WHEN me.event_type='YELLOW' THEN 1 WHEN me.event_type IN ('RED','SECOND_YELLOW') THEN 3 ELSE 0 END) AS fair_play
FROM match_events me
JOIN matches mm ON mm.id=me.match_id AND mm.status='PLAYED'
GROUP BY me.competitor_id
) fp ON fp.competitor_id=tc.id
WHERE tc.tournament_id=?
GROUP BY tc.id, name, fair_play
ORDER BY pts DESC, gd DESC, gf DESC, fair_play ASC, competitorId ASC;
`,
      { replacements: [tournamentId] }
    );
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
