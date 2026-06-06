import { OAuth2Client } from "google-auth-library";
import {
  BadRequestException,
  compare,
  ConflictException,
  generateTokens,
  hash,
  NotFoundException,
  sendMail,
  SYS_MESSAGE,
  SYS_ROLE,
  UnauthorizedException,
  verfiyToken,
} from "../../common/index.js";
import { encyption } from "../../common/utils/encryption.utils.js";
import { userRepostiory } from "../../DB/index.js";
import { otpRepository } from "../../DB/models/otp/otp.repository.js";
import { tokenRepository } from "../../DB/models/token/token.repository.js";
import { redisClient } from "../../DB/redis.connection.js";
import { customAlphabet } from "nanoid";

export const checkUser = async (filter) => {
  return await userRepostiory.getOne(filter);
};

export const createUser = async (userData) => {
  return await userRepostiory.create(userData);
};

export const signup = async (body) => {
  const { email, phoneNumber } = body;

  const user = await checkUser({
    $or: [
      { email: { $eq: email, $exists: true, $ne: null } },
      { phoneNumber: { $eq: phoneNumber, $exists: true, $ne: null } },
    ],
  });
  if (user) throw new ConflictException(SYS_MESSAGE.user.alreadyExist);

  body.role = SYS_ROLE.user;
  body.password = await hash(body.password);
  if (body.phoneNumber) {
    body.phoneNumber = encyption(phoneNumber);
  }

  await sendOTP({ email });

  await redisClient.set(email, JSON.stringify(body), { EX: 2 * 24 * 60 * 60 });
  // return await createUser(body);
};

export const login = async (body) => {
  const { email, password } = body;

  const userExist = await checkUser({
    email: { $eq: email, $exists: true, $ne: null },
  });

  const match = await compare(password, userExist?.password || "ddjaskdad21j2");

  if (!userExist) throw new NotFoundException("invalid credentials");

  if (!match) throw new NotFoundException("invalid credentials");

  if (userExist.twoStepVerfication) {
    await sendOTP(userExist);
    return { message: "OTP send to your mail" };
  }

  const { accessToken, refreshtoken } = generateTokens({
    sub: userExist._id,
    role: userExist.role,
  });
  //generate token
  await redisClient.set(`refreshToken:${userExist._id}`, refreshtoken);
  return { accessToken, refreshtoken };
};

export const verifyAccount = async (body) => {
  const { otp, email } = body;
  // const otpDoc = await otpRepository.getOne({ email });

  const otpDoc = await redisClient.get(`${email}:otp`);

  if (!otpDoc) throw new BadRequestException("otp expired");

  if (otp != otpDoc) {
    // otpDoc.attempts += 1;
    // if (otpDoc.attempts > 3) {
    //   otpRepository.deleteOne({ _id: otpDoc._id });
    //   throw new BadRequestException("too many tries");
    // }
    // await otpDoc.save();
    throw new BadRequestException("invalid otp");
  }
  let data = await redisClient.get(email);
  // await userRepostiory.update({ email }, { isEmailVerified: true });
  await userRepostiory.create(JSON.parse(data));
  await redisClient.del(email);
  await redisClient.del(`${email}:otp`);
  return true;
};

export async function sendOTP(body, loka = undefined ) {
  const { email } = body;
  // const existedOTP = await otpRepository.getOne({ email });
  const existedOTP = await redisClient.exists(`${email}:otp`);
  if (existedOTP)
    throw new BadRequestException("cannot send new OTP old stil exists");

  const otp = Math.floor(100000 + Math.random() * 900000);

  await redisClient.set(`${email}:otp`, otp, { EX: 120 });

  await sendMail({
    to: email,
    subject: "verify your account",
    html: loka ?`<p> your otp to forget password is ${otp}</p>`:`<p> your otp to verify your account is ${otp}</p>`,
  });
}

export const logoutFromAllDevices = async (user) => {
  await userRepostiory.update(
    { _id: user._id },
    { credentialsUpdatedAt: Date.now() },
  );
  return true;
};

export const logout = async (tokenPayload, user) => {
  // await tokenRepository.create({
  //   token: tokenPayload.jti,
  //   userId: user._id,
  //   expiresAt: tokenPayload.exp * 1000,
  // });
  await redisClient.set(`bl_${tokenPayload.jti}`, tokenPayload.jti, { EX: 60 });
};

async function googleVerifyToken(idToken) {
  const clint = new OAuth2Client(
    "416341038388-ditebu10tf39e59054172si49n5vn1uf.apps.googleusercontent.com",
  );
  const ticket = await clint.verifyIdToken({ idToken });
  return ticket.getPayload();
}
export const loginWithGoogle = async (idToken) => {
  const payload = await googleVerifyToken(idToken);
  if (payload.email_verified == false)
    throw new BadRequestException("refused email by google");

  const userExist = await userRepostiory.getOne({ email: payload.email });

  if (!userExist) {
    const createdUser = await userRepostiory.create({
      email: payload.email,
      profilePic: payload.picture,
      userName: payload.name,
      isEmailVerified: true,
      provider: "google",
    });
    return generateTokens({
      sub: createdUser._id,
      role: createdUser.role,
      provider: createdUser.provider,
    });
  }
  return generateTokens({
    sub: userExist._id,
    role: userExist.role,
    provider: userExist.provider,
  });
};

export const refreshTokenService = async (authorization) => {
  const payload = verfiyToken(
    authorization,
    "dadadajhdaj2313hdahdadddada23133qsdsadl00020dasdj3",
  );

  const cashedRefreshToken = await redisClient.get(
    `refreshToken:${payload.sub}`,
  );

  if (cashedRefreshToken != authorization) {
    await logoutFromAllDevices({ _id: payload.sub });
    await redisClient.del(`refreshToken:${payload.sub}`);
    throw new UnauthorizedException("you are not authorized");
  }

  delete payload.exp;
  delete payload.iat;
  const { accessToken, refreshtoken } = generateTokens(payload);
  await redisClient.set(`refreshToken:${payload.sub}`, refreshtoken);
  return { accessToken, refreshtoken };
};

export const userTwoStep = async (user) => {
  await userRepostiory.update(
    {
      _id: user._id,
    },
    { twoStepVerfication: true },
  );

  return true;
};

export const verifyLogin = async (body) => {
  const { otp, email } = body;
  // const otpDoc = await otpRepository.getOne({ email });
  const userExist = await checkUser({
    email: { $eq: email, $exists: true, $ne: null },
  });
  const otpDoc = await redisClient.get(`${email}:otp`);

  if (!otpDoc) throw new BadRequestException("otp expired");

  if (otp != otpDoc) {
    // otpDoc.attempts += 1;
    // if (otpDoc.attempts > 3) {
    //   otpRepository.deleteOne({ _id: otpDoc._id });
    //   throw new BadRequestException("too many tries");
    // }
    // await otpDoc.save();
    throw new BadRequestException("invalid otp");
  }
  
  const { accessToken, refreshtoken } = generateTokens({
    sub: userExist._id,
    role: userExist.role,
  });

  await redisClient.del(`${email}:otp`);
  //generate token
  return { accessToken, refreshtoken };
};

export const forgetPassword = async (body) => {
  const user = await userRepostiory.getOne({ email: body.email });
  if (!user) throw new BadRequestException(SYS_MESSAGE.user.notFound);
  let loka = "password"
  await sendOTP(body, loka);
  return true;
};

export const resetPassword = async (body) => {
 
  const { otp, email , newPassword } = body;
  // const otpDoc = await otpRepository.getOne({ email });

  const otpDoc = await redisClient.get(`${email}:otp`);

  if (!otpDoc) throw new BadRequestException("otp expired");

  if (otp != otpDoc) {
    // otpDoc.attempts += 1;
    // if (otpDoc.attempts > 3) {
    //   otpRepository.deleteOne({ _id: otpDoc._id });
    //   throw new BadRequestException("too many tries");
    // }
    // await otpDoc.save();
    throw new BadRequestException("invalid otp");
  }
     const updatedPassword = await hash(newPassword)
  await userRepostiory.update({email:email},{password:updatedPassword})
  
  await redisClient.del(`${email}:otp`);
  //generate token
  return true
};
