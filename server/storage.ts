// MINIMAL STORAGE - NO DATABASE
export interface IStorage {
  createTrackingRecord: () => Promise<any>;
  getTrackingRecord: () => Promise<any>;
  getTrackingByNumber: () => Promise<any>;
  updateTrackingRecord: () => Promise<any>;
  createTrackingHistory: () => Promise<any>;
  getTrackingHistory: () => Promise<any[]>;
  deleteTrackingHistory: () => Promise<boolean>;
  validateLicenseKey: () => Promise<any>;
}

class NoOpStorage implements IStorage {
  async createTrackingRecord() { return {}; }
  async getTrackingRecord() { return undefined; }
  async getTrackingByNumber() { return undefined; }
  async updateTrackingRecord() { return undefined; }
  async createTrackingHistory() { return {}; }
  async getTrackingHistory() { return []; }
  async deleteTrackingHistory() { return false; }
  async validateLicenseKey() { return undefined; }
}

export const storage = new NoOpStorage();
