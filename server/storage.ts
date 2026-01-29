import { db, hasDb } from "./db";
import {
  trackingRecords,
  trackingHistory,
  licenseKeys,
  type InsertTrackingRecord,
  type InsertTrackingHistory,
  type TrackingRecord,
  type TrackingHistory,
  type LicenseKey,
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  createTrackingRecord: (data: {
    trackingNumber: string;
    courier?: string;
    courierCode?: string;
    status?: string;
    statusDescription?: string;
    origin?: string;
    destination?: string;
    estimatedDelivery?: string;
    lastUpdate?: string;
    events?: unknown;
    rawResponse?: string;
  }) => Promise<Partial<TrackingRecord> & { events?: unknown; estimatedDelivery?: string | null }>;
  getTrackingRecord: (id: string) => Promise<(Partial<TrackingRecord> & { events?: unknown }) | undefined>;
  getTrackingByNumber: (trackingNumber: string) => Promise<(Partial<TrackingRecord> & { events?: unknown }) | undefined>;
  updateTrackingRecord: (id: string, data: Partial<InsertTrackingRecord>) => Promise<unknown>;
  createTrackingHistory: (data: {
    trackingNumber: string;
    courier?: string;
    lastStatus?: string;
  }) => Promise<unknown>;
  getTrackingHistory: (limit?: number) => Promise<Array<{ id: string; trackingNumber: string; courier?: string; lastStatus?: string }>>;
  deleteTrackingHistory: (id: string) => Promise<boolean>;
  validateLicenseKey: (key: string) => Promise<{ isActive: boolean; email?: string; activatedAt?: Date } | undefined>;
}

class NoOpStorage implements IStorage {
  async createTrackingRecord(data: {
    trackingNumber: string;
    courier?: string;
    status?: string;
    events?: unknown;
    estimatedDelivery?: string;
    [k: string]: unknown;
  }) {
    return {
      id: "no-db",
      trackingNumber: data.trackingNumber,
      courier: data.courier,
      status: data.status,
      events: data.events,
      estimatedDelivery: data.estimatedDelivery ?? null,
    };
  }
  async getTrackingRecord() {
    return undefined;
  }
  async getTrackingByNumber() {
    return undefined;
  }
  async updateTrackingRecord() {
    return undefined;
  }
  async createTrackingHistory() {
    return {};
  }
  async getTrackingHistory() {
    return [];
  }
  async deleteTrackingHistory() {
    return false;
  }
  async validateLicenseKey() {
    return undefined;
  }
}

class DbStorage implements IStorage {
  async createTrackingRecord(data: {
    trackingNumber: string;
    courier?: string;
    courierCode?: string;
    status?: string;
    statusDescription?: string;
    origin?: string;
    destination?: string;
    estimatedDelivery?: string;
    lastUpdate?: string;
    events?: unknown;
    rawResponse?: string;
  }) {
    const [r] = await db
      .insert(trackingRecords)
      .values({
        trackingNumber: data.trackingNumber,
        courier: data.courier ?? null,
        courierCode: data.courierCode ?? null,
        status: data.status ?? "pending",
        statusDescription: data.statusDescription ?? null,
        origin: data.origin ?? null,
        destination: data.destination ?? null,
        estimatedDelivery: data.estimatedDelivery ?? null,
        lastUpdate: data.lastUpdate ?? null,
        events: (data.events as InsertTrackingRecord["events"]) ?? [],
        rawResponse: typeof data.rawResponse === "string" ? data.rawResponse : (data.rawResponse != null ? JSON.stringify(data.rawResponse) : null),
      })
      .returning();
    return r as Partial<TrackingRecord> & { events?: unknown; estimatedDelivery?: string | null };
  }

  async getTrackingRecord(id: string) {
    const [r] = await db.select().from(trackingRecords).where(eq(trackingRecords.id, id));
    return r as (Partial<TrackingRecord> & { events?: unknown }) | undefined;
  }

  async getTrackingByNumber(trackingNumber: string) {
    const rows = await db
      .select()
      .from(trackingRecords)
      .where(eq(trackingRecords.trackingNumber, trackingNumber))
      .orderBy(desc(trackingRecords.updatedAt))
      .limit(1);
    const r = rows[0];
    return r as (Partial<TrackingRecord> & { events?: unknown }) | undefined;
  }

  async updateTrackingRecord(id: string, data: Partial<InsertTrackingRecord>) {
    const [r] = await db
      .update(trackingRecords)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(trackingRecords.id, id))
      .returning();
    return r;
  }

  async createTrackingHistory(data: { trackingNumber: string; courier?: string; lastStatus?: string }) {
    const [r] = await db
      .insert(trackingHistory)
      .values({
        trackingNumber: data.trackingNumber,
        courier: data.courier ?? null,
        lastStatus: data.lastStatus ?? null,
      })
      .returning();
    return r;
  }

  async getTrackingHistory(limit = 20) {
    const rows = await db
      .select()
      .from(trackingHistory)
      .orderBy(desc(trackingHistory.searchedAt))
      .limit(limit);
    return rows as Array<{ id: string; trackingNumber: string; courier?: string; lastStatus?: string }>;
  }

  async deleteTrackingHistory(id: string) {
    const result = await db.delete(trackingHistory).where(eq(trackingHistory.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async validateLicenseKey(key: string) {
    const [r] = await db
      .select()
      .from(licenseKeys)
      .where(eq(licenseKeys.licenseKey, key));
    const row = r as LicenseKey | undefined;
    if (!row || !row.isActive) return undefined;
    return {
      isActive: row.isActive,
      email: row.email ?? undefined,
      activatedAt: row.activatedAt ?? undefined,
    };
  }
}

export const storage: IStorage = hasDb ? new DbStorage() : new NoOpStorage();
