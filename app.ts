import Fastify from "fastify";
import dotenv from "dotenv";
import fastifyCors from "@fastify/cors";
import fastifyMultipart from "@fastify/multipart";
import authRoutes from "./src/routes/auth.route";
import clientRoutes from "./src/routes/client.route";
import eggFarmRoutes from "./src/routes/egg_farm.routes";
import healthRoutes from "./src/routes/health.route";
import otpRoutes from "./src/routes/otp.routes";

dotenv.config();

export const app = Fastify({
  logger: {
    level: process.env.LOG_LEVEL || "info",
  },
});

app.addContentTypeParser("application/json", { parseAs: "string" }, (req, body: string, done) => {
  if (!body || body.trim() === "") {
    done(null, null);
    return;
  }
  try {
    const json = JSON.parse(body);
    done(null, json);
  } catch (err: any) {
    err.statusCode = 400;
    done(err, undefined);
  }
});

app.register(fastifyCors, {
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
});
app.register(fastifyMultipart, { limits: { fileSize: 15 * 1024 * 1024 } });

app.register(healthRoutes);
app.register(authRoutes, { prefix: "/auth" });
app.register(otpRoutes, { prefix: "/otp" });
app.register(eggFarmRoutes, { prefix: "/egg-farm" });
app.register(clientRoutes, { prefix: "/client" });
