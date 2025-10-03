import { Sequelize } from "sequelize";
import "dotenv/config";

export const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: "mysql",
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
    logging: false,
    define: {
      freezeTableName: true,
      timestamps: true,
      createdAt: "created_at",
      updatedAt: false,
    },
  }
);

export async function initDb() {
  try {
    await sequelize.authenticate();
    console.log("✅ MySQL conectado");
  } catch (err) {
    console.error("❌ Error conectando MySQL:", err.message);
    process.exit(1);
  }
}
