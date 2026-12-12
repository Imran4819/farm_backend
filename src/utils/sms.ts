import twilio from "twilio";

function getTwilioClient() {
  if (!process.env.TWILIO_SID || !process.env.TWILIO_AUTH_TOKEN) {
    return null;
  }
  return twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);
}

export async function sendSMS(phone: string, otp: string) {
  try {
    const client = getTwilioClient();
    if (!client) {
      return;
    }
    await client.messages.create({
      body: `Your OTP is ${otp}. Do not share it with anyone.`,
      from: process.env.TWILIO_PHONE,
      to: phone,
    });
  } catch (error) {
    console.error("SMS failed", error);
  }
}
