import dns from "dns";
import mongoose, { Mongoose } from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable in .env.local");
}

/**
 * Global cache to reuse the connection across hot reloads in Next.js dev mode
 */
declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: { conn: Mongoose | null; promise: Promise<Mongoose> | null };
}

let cached = global.mongooseCache;

if (!cached) {
  cached = global.mongooseCache = { conn: null, promise: null };
}

async function connectWithFallback(): Promise<Mongoose> {
  const options = {
    bufferCommands: false,
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000,
  };

  try {
    dns.setDefaultResultOrder?.("ipv4first");
  } catch {
    // ignore
  }

  try {
    return await mongoose.connect(MONGODB_URI, options);
  } catch (err: any) {
    const msg = String(err?.message || "");
    const code = String(err?.code || "");
    const isSrvDnsError =
      code === "ECONNREFUSED" ||
      code === "ETIMEOUT" ||
      msg.includes("querySrv") ||
      msg.includes("ECONNREFUSED");

    if (!isSrvDnsError) throw err;

    // Fallback for Windows networks whose local DNS refuses SRV records
    let previousServers: string[] = [];
    try {
      previousServers = dns.getServers();
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
      return await mongoose.connect(MONGODB_URI, options);
    } catch (retryErr) {
      try {
        if (previousServers.length > 0) dns.setServers(previousServers);
      } catch {
        // ignore
      }
      throw retryErr;
    }
  }
}

export async function connectDB(): Promise<Mongoose> {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = connectWithFallback().catch((err) => {
      cached.promise = null;
      throw err;
    });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (e) {
    cached.promise = null;
    throw e;
  }
}
