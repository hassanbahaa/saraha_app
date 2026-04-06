import { verifyToken } from "../constant/utils/jwt.js";
import { UnauthorizedException } from "../constant/index.js";

export const authMiddleware = (roles = []) => {
  return async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new UnauthorizedException("No token provided");
      }

      const token = authHeader.split(" ")[1];
      const decoded = verifyToken(token);

      if (roles.length && !roles.includes(decoded.role)) {
        throw new UnauthorizedException("You don't have permission to perform this action");
      }

      req.user = decoded;
      req.token = token;
      next();
    } catch (error) {
      if (error.name === "TokenExpiredError") {
        next(new UnauthorizedException("Token expired"));
      } else {
        next(new UnauthorizedException("Invalid token"));
      }
    }
  };
};
