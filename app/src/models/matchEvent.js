import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';


export const MatchEvent = sequelize.define('match_events', {
id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
match_id: { type: DataTypes.INTEGER, allowNull: false },
competitor_id: { type: DataTypes.INTEGER, allowNull: false },
event_type: { type: DataTypes.ENUM('GOAL','YELLOW','RED','SECOND_YELLOW'), allowNull: false },
minute_mark: { type: DataTypes.TINYINT }
}, {
indexes: [
{ fields: ['match_id'] },
{ fields: ['competitor_id'] }
]
});