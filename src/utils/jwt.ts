import jwt from "jsonwebtoken";

export function generateToken(user: any) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      client_id: user.client_id,
    },
    process.env.JWT_SECRET as string,
    {
      expiresIn: "7d",
    }
  );
}
