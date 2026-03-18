// file: src/index.js
// This is the main entry point for the Express application.
// It sets up the server, connects to the database, and configures middleware and routes.

// Import necessary modules and configurations
import express from "express";
import bodyParser from "body-parser";
import { connectToDatabase, syncDatabase } from "./models/index.js";
import dotenv from "dotenv";
dotenv.config();

// Import routes for different API versions
import authRoutesV1 from "./routes/v1/auth.js";
import userRoutesV1 from "./routes/v1/users.js";
import authRoutesV2 from "./routes/v2/auth.js";
import userRoutesV2 from "./routes/v2/users.js";

const app = express();

// Configure body-parser to handle JSON with charset=UTF-8
app.use(
  bodyParser.json({
    type: [
      "application/json",
      "application/json; charset=UTF-8",
      "application/json; charset=utf-8",
    ],
  }),
);

// Middleware to add deprecation headers for older API versions
export const addDeprecationHeaders = (version, isDeprecated, deprecationDate) => {
  return (req, res, next) => {
    if (isDeprecated) {
      res.set({
        "X-API-Version-Deprecated": "true",
        "X-API-Deprecation-Date": deprecationDate || "TBD",
        "X-API-Version": version,
      });
    } else {
      res.set({ "X-API-Version": version });
    }
    next();
  };
};

// Mount routes with versioning and deprecation headers
app.use(
  "/v1/auth",
  addDeprecationHeaders("v1", true, "2025-12-31"),
  authRoutesV1,
); // Deprecated
app.use(
  "/v1/users",
  addDeprecationHeaders("v1", true, "2025-12-31"),
  userRoutesV1,
); // Deprecated
app.use("/v2/auth", addDeprecationHeaders("v2", false), authRoutesV2); // Current version
app.use("/v2/users", addDeprecationHeaders("v2", false), userRoutesV2); // Current version

// Root endpoint to indicate API status
app.get("/", (req, res) => {
  res.json({
    message: "API is running",
    versions: {
      v1: { status: "deprecated", deprecationDate: "2025-12-31" },
      v2: { status: "active" },
    },
  });
});

const PORT = process.env.API_PORT || 3008;

async function startServer() {
  try {
    await connectToDatabase();

    // Conditionally sync database only in development or test environments
    if (["development", "test"].includes(process.env.NODE_ENV)) {
      await syncDatabase();
    } else {
      console.log("Skipping database sync in production environment");
    }

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

import { fileURLToPath } from "url";

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  startServer();
}
