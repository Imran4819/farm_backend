import { FastifyInstance } from "fastify";
import otpController from "../controllers/otp.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

export default async function otpRoutes(fastify: FastifyInstance) {
  fastify.post("/send", otpController.sendOtp);
  fastify.post("/verify", otpController.verifyOtp);
  fastify.post("/verify-token", otpController.verifyFirebaseToken);
  fastify.get("/history", { preHandler: [authMiddleware] }, otpController.getOtpHistory);
}
