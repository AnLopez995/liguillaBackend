import express from "express";
import cors from "cors";
import "dotenv/config";
import { initDb, sequelize } from "./app/src/config/db.js";
import "./app/src/models/index.js";
import swaggerUi from "swagger-ui-express";
import swaggerJsdoc from "swagger-jsdoc";

import authRoutes from "./app/src/routes/authRoutes.js";
import tournamentRoutes from "./app/src/routes/tournamentRoutes.js";
import matchRoutes from "./app/src/routes/matchRoutes.js";
import standingsRoutes from "./app/src/routes/standingsRoutes.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/auth", authRoutes);
app.use("/tournaments", tournamentRoutes);
app.use("/matches", matchRoutes);
app.use("/standings", standingsRoutes);

const PORT = process.env.PORT || 8080;

// 🔑 Configuración Swagger
const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Liguilla API",
      version: "1.0.0",
    },
    servers: [{ url: `http://localhost:${PORT}` }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ["./app/src/routes/*.js"],
});

// 🔌 Custom Swagger UI con plugin para auto-login
const swaggerUiOptions = {
  swaggerOptions: {
    persistAuthorization: true, // mantiene el token al refrescar la página
    requestInterceptor: (req) => {
      // Si hacemos login, capturamos el token
      if (req.url.endsWith("/auth/login") && req.method === "POST") {
        try {
          const body = JSON.parse(req.body);
          console.log("📥 Login request desde Swagger:", body.email);
        } catch (e) {
          console.error("Error parseando body login Swagger");
        }
      }
      return req;
    },
    responseInterceptor: (res) => {
      if (res.url.endsWith("/auth/login") && res.status === 200) {
        try {
          const data = JSON.parse(res.text);
          if (data.token) {
            // auto-authenticate Swagger UI
            window.localStorage.setItem("jwtToken", data.token);
            console.log("✅ Token guardado en Swagger:", data.token);
          }
        } catch (e) {
          console.error("Error guardando token en Swagger:", e.message);
        }
      }
      return res;
    },
  },
};

app.use(
  "/docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, swaggerUiOptions)
);

(async () => {
  await initDb();
  await sequelize.sync({ alter: false });
  app.listen(PORT, () =>
    console.log(`🚀 API corriendo en http://localhost:${PORT}`)
  );
})();
