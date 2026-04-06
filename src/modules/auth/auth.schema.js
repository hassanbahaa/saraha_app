import Joi from "joi";

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

export const registerSchema = Joi.object({
  userName: Joi.string().min(3).max(20).required(),
  email: Joi.string().email().required(),
  password: Joi.string().pattern(passwordRegex).required()
    .messages({ 'string.pattern.base': 'Password must have minimum 8 characters, at least one uppercase letter, one lowercase letter, one number and one special character' }),
  rePassword: Joi.any().valid(Joi.ref('password')).required()
    .messages({ 'any.only': 'rePassword must match password' }),
  phoneNumber: Joi.string().required(),
  gender: Joi.number().valid(1, 2).optional(),
  role: Joi.number().valid(1, 2).optional()
}).options({ stripUnknown: true });

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
}).options({ stripUnknown: true });
