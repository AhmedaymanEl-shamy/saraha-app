import { DBRebository } from "../../db.repository.js";
import { OTP } from "./otp.model.js";

class OTPRepository extends DBRebository {
  constructor() {
    super(OTP);
  }
}

export const otpRepository = new OTPRepository();
