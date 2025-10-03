import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const TournamentCompetitor = sequelize.define(
  "tournament_competitors",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    tournament_id: { type: DataTypes.INTEGER, allowNull: false },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    nickname: { type: DataTypes.STRING(60) },
  },
  {
    indexes: [
      { unique: true, fields: ["tournament_id", "user_id"] },
      { fields: ["tournament_id"] },
    ],
  }
);
