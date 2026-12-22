import { MongoClient, type Db } from "mongodb";

// Server-only helper. Never import this from client components.
// Reuses the same connection string and database as the Better Auth setup in lib/auth.ts.
const DB_NAME = process.env.MONGODB_DB ?? "HealthHelp";

type MongoConnection = { client: MongoClient; db: Db };

const globalForMongo = globalThis as typeof globalThis & {
  __healthhelpMongo?: MongoConnection;
};

export async function getMongoClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI ?? process.env.MONGODB_ULI;
  if (!uri) {
    throw new Error("MongoDB connection string is not configured (MONGODB_URI or MONGODB_ULI).");
  }

  if (!globalForMongo.__healthhelpMongo) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
    await client.connect();
    globalForMongo.__healthhelpMongo = { client, db: client.db(DB_NAME) };
  }

  return globalForMongo.__healthhelpMongo.client;
}

export async function getDb(): Promise<Db> {
  await getMongoClient();
  return globalForMongo.__healthhelpMongo!.db;
}
