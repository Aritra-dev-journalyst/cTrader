import express from "express";
import morgan from "morgan";
import dotenv from "dotenv";
import path from "path";
import cTraderRouter from "./routes/cTrader.routes";

dotenv.config();

const app = express();

app.use(express.json());
app.use(morgan("dev"));

// Serve static files from public directory
app.use(express.static(path.join(__dirname, "../public")));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use(cTraderRouter);

const port = process.env.PORT ? Number(process.env.PORT) : 4000;
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Server listening on http://localhost:${port}`);
});


