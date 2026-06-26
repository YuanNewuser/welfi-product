import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { config } from "./config.js";
import { router } from "./routes.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: config.webOrigin }));
app.use(express.json());
app.use(morgan("dev"));
app.use("/api", router);

app.use((error, _req, res, _next) => {
  const status = error.statusCode || 500;
  res.status(status).json({
    message: error.message || "Unexpected server error",
    details: error.errors || undefined
  });
});

app.listen(config.port, config.host, () => {
  console.log(`Welfi API listening on http://${config.host}:${config.port}`);
});
