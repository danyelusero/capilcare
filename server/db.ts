import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, User, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;
let _dbConnectionFailed = false;

// In-memory fallback store when no database is available
const _memoryUsers = new Map<string, User>();
let _nextId = 1;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (_dbConnectionFailed) return null;
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
      // Test the connection with a lightweight query
      await (_db as any).execute("SELECT 1");
    } catch (error) {
      console.warn("[Database] Failed to connect, using in-memory fallback:", (error as any)?.cause?.code ?? error);
      _db = null;
      _dbConnectionFailed = true;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();

  // In-memory fallback
  if (!db) {
    const existing = _memoryUsers.get(user.openId);
    const now = new Date();
    const role = user.role ?? (user.openId === ENV.ownerOpenId ? "admin" : "user");
    const updated: User = {
      id: existing?.id ?? _nextId++,
      openId: user.openId,
      name: user.name !== undefined ? user.name : (existing?.name ?? null),
      email: user.email !== undefined ? user.email : (existing?.email ?? null),
      loginMethod: user.loginMethod !== undefined ? user.loginMethod : (existing?.loginMethod ?? null),
      role: role as "user" | "admin",
      phone: existing?.phone ?? null,
      dateOfBirth: existing?.dateOfBirth ?? null,
      gender: existing?.gender ?? null,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      lastSignedIn: user.lastSignedIn ?? now,
    };
    _memoryUsers.set(user.openId, updated);
    console.log("[Database] In-memory upsert for:", user.openId);
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string): Promise<User | undefined> {
  const db = await getDb();

  // In-memory fallback
  if (!db) {
    return _memoryUsers.get(openId);
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// TODO: add feature queries here as your schema grows.
