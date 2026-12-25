/**
 * Authoritative process-local live session registry.
 *
 * Satisfies Member B's `PlanningAuthenticationVerifier.isSessionActive(session)`
 * contract, which requires a synchronous boolean check against current session
 * state and fails closed on unknown, expired, or revoked sessions.
 *
 * IMPORTANT: For multi-instance horizontal deployments, replace or back this
 * store with a synchronized shared session store (e.g., Redis snapshot synced
 * on revocation) or adapt Member B's boundary to an asynchronous check.
 */

export type LiveSessionRecord = Readonly<{
  tenantId: string;
  userId: string;
  sessionId: string;
  expiresAt: number; // Unix milliseconds
  revokedAt: number | null;
}>;

export type SessionCheckInput = Readonly<{
  tenantId: string;
  userId: string;
  sessionId: string;
  expiresAt: number;
}>;

export class LiveSessionStore {
  private readonly sessions = new Map<string, LiveSessionRecord>();
  private readonly now: () => number;

  constructor(now: () => number = () => Date.now()) {
    this.now = now;
  }

  register(input: SessionCheckInput): LiveSessionRecord {
    this.pruneExpired();
    if (!input.tenantId || !input.userId || !input.sessionId) {
      throw new RangeError("tenantId, userId, and sessionId are required");
    }
    if (!Number.isSafeInteger(input.expiresAt) || input.expiresAt <= this.now()) {
      throw new RangeError("expiresAt must be a future Unix timestamp in milliseconds");
    }
    const existing = this.sessions.get(input.sessionId);
    if (existing?.revokedAt !== null && existing !== undefined) {
      throw new RangeError("Cannot re-register a revoked session");
    }
    const record: LiveSessionRecord = Object.freeze({
      tenantId: input.tenantId,
      userId: input.userId,
      sessionId: input.sessionId,
      expiresAt: input.expiresAt,
      revokedAt: null,
    });
    this.sessions.set(input.sessionId, record);
    return record;
  }

  revoke(sessionId: string): boolean {
    const existing = this.sessions.get(sessionId);
    if (!existing) return false;
    if (existing.revokedAt !== null) return true;
    this.sessions.set(
      sessionId,
      Object.freeze({
        ...existing,
        revokedAt: this.now(),
      }),
    );
    return true;
  }

  revokeAllForUser(userId: string): number {
    let count = 0;
    const timestamp = this.now();
    for (const [id, record] of this.sessions.entries()) {
      if (record.userId === userId && record.revokedAt === null) {
        this.sessions.set(id, Object.freeze({ ...record, revokedAt: timestamp }));
        count++;
      }
    }
    return count;
  }

  /**
   * Synchronous authoritative check. Returns true ONLY when the exact
   * (tenantId, userId, sessionId, expiresAt) record exists, has not been
   * revoked, and has not expired.
   */
  isActive(session: SessionCheckInput): boolean {
    if (!session || typeof session !== "object") return false;
    if (
      typeof session.tenantId !== "string" ||
      typeof session.userId !== "string" ||
      typeof session.sessionId !== "string" ||
      !Number.isSafeInteger(session.expiresAt)
    ) {
      return false;
    }
    const record = this.sessions.get(session.sessionId);
    if (!record) return false;
    if (record.revokedAt !== null) return false;
    if (record.tenantId !== session.tenantId) return false;
    if (record.userId !== session.userId) return false;
    if (record.expiresAt !== session.expiresAt) return false;
    return record.expiresAt > this.now();
  }

  pruneExpired(): void {
    const current = this.now();
    for (const [id, record] of this.sessions.entries()) {
      if (record.expiresAt <= current) {
        this.sessions.delete(id);
      }
    }
  }
}

export const defaultLiveSessionStore = new LiveSessionStore();
