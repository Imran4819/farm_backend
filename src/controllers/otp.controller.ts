import { FastifyReply, FastifyRequest } from "fastify";
import otpService from "../services/otp.service";

class OtpController {
  sendOtp = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const body = (request.body || {}) as any;
      const result = await otpService.sendOtp(body);
      return reply.send(result);
    } catch (error: any) {
      return reply.code(400).send({
        success: false,
        message: error.message || "Failed to send OTP",
      });
    }
  };

  verifyOtp = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const body = (request.body || {}) as any;
      const result = await otpService.verifyOtp(body);
      return reply.send(result);
    } catch (error: any) {
      return reply.code(400).send({
        success: false,
        message: error.message || "Failed to verify OTP",
      });
    }
  };

  verifyFirebaseToken = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const body = (request.body || {}) as any;
      const result = await otpService.verifyFirebaseToken(body);
      return reply.send(result);
    } catch (error: any) {
      return reply.code(400).send({
        success: false,
        message: error.message || "Failed to verify Firebase token",
      });
    }
  };

  getOtpHistory = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const query = (request.query || {}) as any;
      const records = await otpService.getOtpHistory(query);
      return reply.send({
        success: true,
        data: records,
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        message: error.message || "Failed to fetch OTP history",
      });
    }
  };
}

export default new OtpController();
