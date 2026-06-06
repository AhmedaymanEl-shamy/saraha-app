import jwt from "jsonwebtoken";
import crypto from "crypto";
export function signToken(payload, secret, options) {
  payload.jti = crypto.randomBytes(10).toString("hex");
  return jwt.sign(payload, secret, options);
}
export function verfiyToken(
  token,
  secret = "dadadajhdaj2313hdahdadddada23133qsdsadl00020dasdj3",
) {
  return jwt.verify(token, secret);
}

export function generateTokens(payload) {
  const accessToken = signToken(payload, "dadadajhdaj2313hdahdadd0dasdj3", {
    expiresIn: "1h",
  });
  const refreshtoken = signToken(
    payload,
    "dadadajhdaj2313hdahdadddada23133qsdsadl00020dasdj3",
    { expiresIn: "1y" },
  );
  return { accessToken, refreshtoken };
}
