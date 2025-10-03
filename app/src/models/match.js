import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const Match = sequelize.define(
  "matches",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    tournament_id: { type: DataTypes.INTEGER, allowNull: false },
    match_day: { type: DataTypes.INTEGER, allowNull: false },
    local_competitor_id: { type: DataTypes.INTEGER, allowNull: false },
    away_competitor_id: { type: DataTypes.INTEGER, allowNull: false },
    scheduled_at: { type: DataTypes.DATE },
    status: {
      type: DataTypes.ENUM("PENDING", "PLAYED", "WALKOVER"),
      defaultValue: "PENDING",
    },
    local_goals: { type: DataTypes.INTEGER, defaultValue: 0 },
    away_goals: { type: DataTypes.INTEGER, defaultValue: 0 },
  },
  {
    indexes: [{ fields: ["tournament_id", "match_day"] }],
  }
);
