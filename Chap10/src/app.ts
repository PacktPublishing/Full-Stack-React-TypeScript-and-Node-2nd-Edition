import "dotenv/config";
import express from "express";
import { prisma } from "./db.js";
import userRouter from "./routes/userRoutes.js";
import postRouter from "./routes/postRoutes.js";
import transactionRouter from "./routes/transactionRoutes.js";
import {
  prismaErrorHandler,
  generalErrorHandler,
} from "./middleware/errorHandler.js";

export const app = express();
app.use(express.json());
app.use(userRouter);
app.use(postRouter);
app.use(transactionRouter);

app.use(prismaErrorHandler);
app.use(generalErrorHandler);

if (process.env.NODE_ENV !== "test") {
  const PORT = process.env.PORT || 8000;
  app.listen(PORT, () => {
    console.log(`Express server running on port ${PORT}`);
  });
}

process.on("SIGINT", async () => {
  await prisma.$disconnect();
  process.exit(0);
});
