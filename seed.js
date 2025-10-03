import bcrypt from "bcrypt";
import {
  sequelize,
  User,
  Tournament,
  TournamentCompetitor,
} from "./app/src/models/index.js";

(async () => {
  try {
    await sequelize.sync({ force: true });
    console.log("📦 Tablas recreadas");

    // Usuarios
    const pass = await bcrypt.hash("123456", 10);
    const admin = await User.create({
      display_name: "Admin",
      email: "admin@test.com",
      password_hash: pass,
      role: "ADMIN",
    });
    const players = [];
    for (let i = 1; i <= 6; i++) {
      players.push(
        await User.create({
          display_name: `Jugador${i}`,
          email: `jug${i}@test.com`,
          password_hash: pass,
        })
      );
    }

    // Torneo demo
    const torneo = await Tournament.create({
      name: "Demo Liguilla",
      description: "Torneo de prueba",
      rounds: 1,
    });
    for (const p of players) {
      await TournamentCompetitor.create({
        tournament_id: torneo.id,
        user_id: p.id,
      });
    }

    console.log("✅ Datos de prueba listos");
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
})();
