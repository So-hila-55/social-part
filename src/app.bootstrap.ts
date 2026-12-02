

import express from "express";
import type { Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { PORT } from "./config/config.service";
import authRouter from "./modules/auth/auth.controller";
import { globalErrorHandling } from "./common/utils/globalErrorHandling";
import { connectionDB } from "./DB/connectionDB";

const app = express();
const port = PORT;

const limiter = rateLimit({
  windowMs: 60 * 5 * 1000,
  limit: 20,
  message: {
    success: false,
    message: "Too Many Request",
  },
});

export const bootstrap = async () => {
  await connectionDB();

  app.use(express.json(), cors(), helmet(), limiter);

  app.get("/", (req: Request, res: Response, next: NextFunction) => {
    res.status(200).json({ message: "hello on my app" });
  });

  app.use("/auth", authRouter);

  app.use("{/*demo}", (req: Request, res: Response, next: NextFunction) => {
    res.status(404).json({
      message: `Url:${req.originalUrl} with method:${req.method} not found`,
    });
  });

  app.use(globalErrorHandling);

  app.listen(port, () => console.log(`Example app listening on port ${port}!`));
};