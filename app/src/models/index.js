import { sequelize } from '../config/db.js';
import { User } from './user.js';
import { Tournament } from './tournament.js';
import { TournamentCompetitor } from './tournamentCompetitor.js';
import { Match } from './match.js';
import { MatchEvent } from './matchEvent.js';


// Associations
TournamentCompetitor.belongsTo(Tournament, { foreignKey: 'tournament_id' });
Tournament.hasMany(TournamentCompetitor, { foreignKey: 'tournament_id' });


TournamentCompetitor.belongsTo(User, { foreignKey: 'user_id' });
User.hasMany(TournamentCompetitor, { foreignKey: 'user_id' });


Match.belongsTo(Tournament, { foreignKey: 'tournament_id' });
Tournament.hasMany(Match, { foreignKey: 'tournament_id' });


Match.belongsTo(TournamentCompetitor, { as: 'local', foreignKey: 'local_competitor_id' });
Match.belongsTo(TournamentCompetitor, { as: 'away', foreignKey: 'away_competitor_id' });


MatchEvent.belongsTo(Match, { foreignKey: 'match_id' });
Match.hasMany(MatchEvent, { foreignKey: 'match_id' });


MatchEvent.belongsTo(TournamentCompetitor, { foreignKey: 'competitor_id' });
TournamentCompetitor.hasMany(MatchEvent, { foreignKey: 'competitor_id' });


export {
sequelize,
User,
Tournament,
TournamentCompetitor,
Match,
MatchEvent
};