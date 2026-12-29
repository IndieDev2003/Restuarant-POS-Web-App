import { type Db, MongoClient } from "mongodb";

interface MongoClientCache {
  client: MongoClient | null;
}

declare global {
  var mongoClientCache: MongoClientCache | undefined;
}

const cached: MongoClientCache = globalThis.mongoClientCache ?? {
  client: null,
};

if (!globalThis.mongoClientCache) {
  globalThis.mongoClientCache = cached;
}

function getMongoUri(): string {
  // MongoClient is lazy and does not connect on construction, so a placeholder
  // URI allows `pnpm build` to evaluate modules without runtime env secrets.
  return process.env.MONGO_URI || "mongodb://127.0.0.1:27017/restro-pos";
}

export function getMongoClient(): MongoClient {
  if (!cached.client) {
    cached.client = new MongoClient(getMongoUri(), {
      maxPoolSize: 10,
    });
  }
  return cached.client;
}

export const mongoClient: MongoClient = getMongoClient();

export function getMongoDb(): Db {
  return mongoClient.db();
}
