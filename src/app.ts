import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import authRoutes from "./routes/auth";
import lessonsRoutes from "./routes/lessons";
import vocabRoutes from "./routes/vocab";
import protectedRoutes from "./routes/protected";

import rankRoutes from "./routes/rank";
import badgeRoutes from "./routes/badge";
import notificationRoutes from "./routes/notification";
import reportRoutes from "./routes/report";

import userRoutes from "./routes/user";
import quizRoutes from "./routes/quiz";
import videoRoutes from "./routes/video";
import translationRoutes from "./routes/translation";
import progressionRoutes from "./routes/progression";
import topicRoutes from "./routes/topic";
import activityRoutes from "./routes/activity";
import lessonResultRoutes from "./routes/lessonResult";
import quizResultRoutes from "./routes/quizResult";

const app = express();

/* -------------------------------------------------------------------------- */
/* 🛡️  CORS CONFIGURATION (FIX PATCH + AUTHORIZATION)                         */
/* -------------------------------------------------------------------------- */
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "http://localhost:3000",
  "http://10.0.2.2:4000",
  "http://172.16.16.56:4000", // Mobile app IP (corrected)
  "http://172.16.16.56", // Mobile app IP without port
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        console.warn(`❌ CORS blocked request from origin: ${origin}`);
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "Origin",
      "X-Requested-With",
      "Accept",
    ],
    exposedHeaders: ["Authorization"],
    optionsSuccessStatus: 204,
  })
);

// ✅ Express 5 compatible CORS preflight handler
app.use((req, res, next) => {
  if (req.method === "OPTIONS") {
    res.header("Access-Control-Allow-Origin", req.headers.origin || "*");
    res.header("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization, Origin, X-Requested-With, Accept");
    return res.sendStatus(204);
  }
  next();
});

/* -------------------------------------------------------------------------- */
app.use(helmet());
app.use(express.json({ limit: "10mb" }));
app.use(morgan("dev"));

app.get("/health", (_req, res) => res.status(200).json({ status: "ok" }));
app.post("/api/debug-ping", (req, res) => res.json({ ok: true, body: req.body }));

app.use("/api/auth", authRoutes);
app.use("/api/protected", protectedRoutes);
app.use("/api/lessons", lessonsRoutes);
app.use("/api/lessons", lessonResultRoutes);
app.use("/api/vocab", vocabRoutes);

app.use("/api/ranks", rankRoutes);
app.use("/api/badges", badgeRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reports", reportRoutes);

app.use("/api/users", userRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/quizzes", quizResultRoutes);
app.use("/api/videos", videoRoutes);
app.use("/api/translation", translationRoutes);
app.use("/api/progressions", progressionRoutes);
app.use("/api/topics", topicRoutes);
app.use("/api/activities", activityRoutes);

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: { message: err.message || "Internal Server Error" } });
});

export default app;