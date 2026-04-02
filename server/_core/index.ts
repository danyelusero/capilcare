import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  // OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);
  // Stripe Webhook (needs raw body for signature verification)
  app.post("/api/stripe/webhook", express.raw({ type: "application/json" }), async (req, res) => {
    const sig = req.headers["stripe-signature"];
    const { stripe } = await import("./stripe");
    const { getDb } = await import("../db");
    const { appointments, notifications } = await import("../../drizzle/schema");
    const { eq } = await import("drizzle-orm");
    const { notifyOwner } = await import("./notification");

    let event;

    try {
      if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) {
        throw new Error("Stripe or Webhook Secret not configured");
      }
      event = stripe.webhooks.constructEvent(req.body, sig as string, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (err: any) {
      console.error(`[Stripe Webhook] Error: ${err.message}`);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as any;
      const appointmentId = parseInt(session.metadata.appointmentId);

      const db = await getDb();
      if (db) {
        // Update appointment status
        await db.update(appointments)
          .set({ paymentStatus: "paid", status: "confirmed" })
          .where(eq(appointments.id, appointmentId));

        const [appt] = await db.select().from(appointments).where(eq(appointments.id, appointmentId));
        if (appt) {
          // Notify patient
          await db.insert(notifications).values({
            userId: appt.patientId,
            title: "Pagamento confirmado!",
            message: `Sua consulta para o dia ${appt.scheduledAt.toLocaleDateString("pt-BR")} foi confirmada.`,
            type: "appointment",
            relatedId: appt.id,
          });

          // Notify owner
          await notifyOwner({
            title: "Pagamento Recebido - Consulta Confirmada",
            content: `O pagamento da consulta #${appt.id} foi processado e o status foi alterado para Confirmado.`,
          });
        }
      }
    }

    res.json({ received: true });
  });

  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
