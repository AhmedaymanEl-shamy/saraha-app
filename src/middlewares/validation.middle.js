import { BadRequestException, SYS_GENDER, SYS_ROLE } from "../common/index.js";
import joi from "joi"
export const isValid = (schema) => {
  return (req, res, next) => {
    const validationResult = schema.validate(req.body, {
      abortEarly: false,
    });

    if (validationResult.error) {
      let errorMessage = validationResult.error.details.map((err) => {
        return { message: err.message, path: err.path[0] };
      });
      throw new BadRequestException("validation failed", errorMessage);
    }
    next();
  };
};

export const golbalFileds = {
  userName: joi
    .string()
    .min(2)
    .max(20)
    .trim()
    .messages({
      "string.min": "username must be more than 2 chars",
      "string.max": "username must be less than 20 chars",
      "string.base": "username must be string",
      "any.required": "username is required",
    })
    .required(),
  email: joi
    .string()
    .when("phoneNumber", {
      is: joi.exist(),
      then: joi.optional(),
      otherwise: joi.required(),
    })
    .pattern(/^\w{2,20}@(gmail|yahoo|icloud){1}(.com|.edu|.eg|.net){1,3}$/)
    .messages({ "string.pattern.base": "Email must be valid" }),
  phoneNumber: joi
    .string()
    .pattern(/^(00201|01|\+201)[0125]{1}[0-9]{8}$/)
    .messages({ "string.pattern.base": "phonenumber must be valid " }),
  gender: joi
    .number()
    .valid(...Object.values(SYS_GENDER))
    .default(0),
  role: joi
    .number()
    .valid(...Object.values(SYS_ROLE))
    .default(0),
  password: joi
    .string()
    .pattern(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
    ),
        rePassword: joi
          .string()
          .valid(joi.ref("password"))
          .messages({ "any.only": "rePassword didn't match" }),
            
};
