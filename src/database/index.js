import mongoose from "mongoose";
import dns from "dns";

// Force a reliable public DNS resolver for the Atlas SRV lookup — LOCAL ONLY.
// Some local/ISP DNS servers refuse SRV queries (querySrv ECONNREFUSED),
// which breaks `mongodb+srv://`. On Vercel (serverless) the platform's own
// resolver handles this, and forcing an external DNS can break the connection,
// so we only override when NOT running on Vercel.
if (!process.env.VERCEL) {
  try {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
  } catch (e) {
    console.warn("Could not override DNS servers:", e?.message);
  }
}

// MongoDB URI - Next.js automatically loads .env files
const MONGODB_URI = process.env.MONGODB_URI;

export default async function connectToDB() {
  try {
    // Check if already connected
    if (mongoose.connections[0].readyState) {
      console.log("Already connected to database");
      return;
    }

    // Validate MongoDB URI
    if (!MONGODB_URI) {
      console.error("MONGODB_URI is not defined in environment variables");
      throw new Error("Please define MONGODB_URI in your .env file");
    }

    await mongoose.connect(MONGODB_URI);
    console.log("Database connected successfully");
  } catch (e) {
    console.error("Database connection error:", e.message);
    throw e;
  }
}
