import express, { Application, Request, Response } from "express";
import cors from "cors";

import apiRoutes from "./routes";

const app: Application = express();

// CORS – allow the deployed Vercel frontend + local dev
const allowedOrigins = [
  process.env.CLIENT_ORIGIN, // e.g. https://your-app.vercel.app
  "http://localhost:3000",
  "http://localhost:3001",
  "http://localhost:5173",
  "http://localhost:5174",
].filter(Boolean) as string[];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (curl / Postman / server-to-server)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      callback(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Root route
app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "OK",
    message: "Mini ERP + CRM API is running",
  });
});

// Health check endpoint
app.get("/api/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "OK",
    message: "Server is running smoothly",
  });
});

// API Routes
app.use("/api", apiRoutes);

export default app;
