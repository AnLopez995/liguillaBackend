import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const Tournament = sequelize.define("tournaments", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING(120), allowNull: false },
  description: { type: DataTypes.STRING(300) },
  start_date: { type: DataTypes.DATEONLY },
  rounds: { type: DataTypes.TINYINT, defaultValue: 1 },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
});
