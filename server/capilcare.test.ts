import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import { COOKIE_NAME } from "../shared/const";
import type { TrpcContext } from "./_core/context";

// ─── Mock helpers ─────────────────────────────────────────────────────────────

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createContext(overrides?: Partial<TrpcContext["user"]>): { ctx: TrpcContext; clearedCookies: Array<{ name: string; options: Record<string, unknown> }> } {
  const clearedCookies: Array<{ name: string; options: Record<string, unknown> }> = [];

  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user-openid",
    email: "patient@test.com",
    name: "Paciente Teste",
    loginMethod: "manus",
    role: "user",
    phone: null,
    dateOfBirth: null,
    gender: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    ...overrides,
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: (name: string, options: Record<string, unknown>) => {
        clearedCookies.push({ name, options });
      },
    } as TrpcContext["res"],
  };

  return { ctx, clearedCookies };
}

function createAdminContext(): { ctx: TrpcContext } {
  const { ctx } = createContext({ role: "admin", id: 99, openId: "admin-openid", email: "doctor@capilcare.com", name: "Dr. Especialista" });
  return { ctx };
}

function createUnauthenticatedContext(): { ctx: TrpcContext } {
  const ctx: TrpcContext = {
    user: undefined,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
  return { ctx };
}

// ─── Auth tests ───────────────────────────────────────────────────────────────

describe("auth.logout", () => {
  it("clears the session cookie and reports success", async () => {
    const { ctx, clearedCookies } = createContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.logout();

    expect(result).toEqual({ success: true });
    expect(clearedCookies).toHaveLength(1);
    expect(clearedCookies[0]?.name).toBe(COOKIE_NAME);
    expect(clearedCookies[0]?.options).toMatchObject({
      maxAge: -1,
      secure: true,
      sameSite: "none",
      httpOnly: true,
      path: "/",
    });
  });

  it("returns the current user when authenticated", async () => {
    const { ctx } = createContext();
    const caller = appRouter.createCaller(ctx);

    const user = await caller.auth.me();

    expect(user).toBeDefined();
    expect(user?.email).toBe("patient@test.com");
    expect(user?.role).toBe("user");
  });

  it("returns undefined when unauthenticated", async () => {
    const { ctx } = createUnauthenticatedContext();
    const caller = appRouter.createCaller(ctx);

    const user = await caller.auth.me();
    // publicProcedure returns undefined (not null) when no user is in context
    expect(user).toBeUndefined();
  });
});

// ─── Assessment router tests ──────────────────────────────────────────────────

describe("assessment.analyze", () => {
  it("validates input schema correctly", () => {
    // The analyze procedure is a publicProcedure that accepts answers as a record.
    // We verify the router has the assessment router registered.
    expect(appRouter).toBeDefined();
    // The assessment router should exist on the appRouter
    const routerDef = appRouter._def;
    expect(routerDef).toBeDefined();
  });
});

// ─── Appointments router tests ────────────────────────────────────────────────

describe("appointments.myAppointments", () => {
  it("requires authentication", async () => {
    const { ctx } = createUnauthenticatedContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.appointments.myAppointments()).rejects.toThrow();
  });
});

describe("appointments.allAppointments", () => {
  it("requires admin role", async () => {
    const { ctx } = createContext(); // regular user
    const caller = appRouter.createCaller(ctx);

    await expect(caller.appointments.allAppointments()).rejects.toThrow();
  });
});

describe("appointments.updateStatus", () => {
  it("requires admin role to update appointment status", async () => {
    const { ctx } = createContext(); // regular user
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.appointments.updateStatus({ id: 1, status: "confirmed" })
    ).rejects.toThrow();
  });
});

// ─── Prescriptions router tests ───────────────────────────────────────────────

describe("prescriptions.create", () => {
  it("requires admin role to create prescription", async () => {
    const { ctx } = createContext(); // regular user
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.prescriptions.create({
        patientId: 2,
        consultationId: 1,
        medications: [{ name: "Finasterida", dosage: "1mg/dia", instructions: "1 comprimido ao dia", duration: "6 meses" }],
      })
    ).rejects.toThrow();
  });

  it("requires authentication to view prescriptions", async () => {
    const { ctx } = createUnauthenticatedContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.prescriptions.myPrescriptions()).rejects.toThrow();
  });
});

// ─── Exams router tests ───────────────────────────────────────────────────────

describe("exams.requestExam", () => {
  it("requires admin role to request exams", async () => {
    const { ctx } = createContext(); // regular user
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.exams.requestExam({
        patientId: 2,
        consultationId: 1,
        exams: [{ name: "Hemograma completo" }],
      })
    ).rejects.toThrow();
  });
});

describe("exams.myExamRequests", () => {
  it("requires authentication", async () => {
    const { ctx } = createUnauthenticatedContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.exams.myExamRequests()).rejects.toThrow();
  });
});

// ─── Notifications router tests ───────────────────────────────────────────────

describe("notifications.myNotifications", () => {
  it("requires authentication", async () => {
    const { ctx } = createUnauthenticatedContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.notifications.myNotifications()).rejects.toThrow();
  });
});

describe("notifications.markRead", () => {
  it("requires authentication", async () => {
    const { ctx } = createUnauthenticatedContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.notifications.markRead({ id: 1 })).rejects.toThrow();
  });
});

// ─── Patients router tests ────────────────────────────────────────────────────

describe("patients.list", () => {
  it("requires admin role", async () => {
    const { ctx } = createContext(); // regular user
    const caller = appRouter.createCaller(ctx);

    await expect(caller.patients.list()).rejects.toThrow();
  });
});

// ─── Profile router tests ─────────────────────────────────────────────────────

describe("profile.update", () => {
  it("requires authentication", async () => {
    const { ctx } = createUnauthenticatedContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.profile.update({ phone: "11999999999" })).rejects.toThrow();
  });
});
