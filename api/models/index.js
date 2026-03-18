//file models/index.js
// This file initializes Sequelize and defines the database connection.
// It also imports and initializes models, and exports them for use in the application.
import pkg from "sequelize";
const { Sequelize, DataTypes } = pkg;
import dotenv from "dotenv";
dotenv.config(); // Load .env variables

// Import models
import userModel from "./userModel.js";

// Determine which DATABASE_URL to use based on environment
const env = process.env.NODE_ENV || "development";
const databaseUrl = {
  development: process.env.DATABASE_URL_DEV,
  test: process.env.DATABASE_URL_TEST,
  production: process.env.DATABASE_URL_PROD,
}[env];

if (!databaseUrl) {
  console.error(`No DATABASE_URL found for NODE_ENV=${env}`);
  process.exit(1);
}

// Create Sequelize instance using DATABASE_URL
export const sequelize = new Sequelize(databaseUrl, {
  dialect: "postgres",
  logging: (msg) => console.log(`[Sequelize] ${msg}`), // Custom logging function
  define: {
    underscored: true, // Use snake_case for database columns
  },
  // dialectOptions: {
  //   ssl: env === 'production' ? { require: true, rejectUnauthorized: false } : false,
  // },
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
  timezone: "+08:00", // Set timezone to PHT
  benchmark: true, // Log query execution time
});

// Test database connection
export async function connectToDatabase() {
  try {
    await sequelize.authenticate();
    console.log("Sequelize connected successfully");
  } catch (error) {
    console.error("Sequelize connection error:", error);
    process.exit(1);
  }
}

// Define models
export const User = userModel(sequelize, DataTypes);

// Sync models with database
export async function syncDatabase() {
  const syncAlter = process.env.SEQUELIZE_SYNC_ALTER === "true";
  const syncForce = process.env.SEQUELIZE_SYNC_FORCE === "true";

  if (!syncAlter && !syncForce) {
    console.log("Sequelize sync skipped (ALTER and FORCE are false)");
    return;
  }

  try {
    console.log(
      `Syncing database (alter: ${syncAlter}, force: ${syncForce})...`,
    );
    await sequelize.sync({ alter: syncAlter, force: syncForce });
    console.log("Database synced successfully");
  } catch (error) {
    console.error("Error syncing database:", error);
    throw error; // Rethrow to let the caller handle it
  }
}
