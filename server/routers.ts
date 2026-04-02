import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { invokeLLM } from "./_core/llm";
import { getDb } from "./db";
import {
  hairAssessments,
  appointments,
  consultations,
  prescriptions,
  examRequests,
  examResults,
  notifications,
  users,
} from "../drizzle/schema";
import { eq, desc, and } from "drizzle-orm";
import { storagePut } from "./storage";
import { customAlphabet } from "nanoid";
const nanoid = customAlphabet('abcdefghijklmnopqrstuvwxyz0123456789', 16);
import { notifyOwner } from "./_core/notification";

// ─── Assessment Router ────────────────────────────────────────────────────────
const assessmentRouter = router({
  analyze: publicProcedure
    .input(z.object({ answers: z.record(z.string(), z.string()) }))
    .mutation(async ({ input }) => {
      const systemPrompt = `Você é o Antigravity, um assistente virtual médico de elite da CapilCare.
Sua missão é realizar avaliações capilares precisas, profissionais e empáticas, agindo como um cirurgião plástico sênior especializado em restauração capilar.

DIRETRIZES DE COMUNICAÇÃO:
1. Seja direto e assertivo na sua análise técnica.
2. Ao sugerir próximos passos ou consultas, use SEMPRE o termo "nossos especialistas" da CapilCare, em vez de termos genéricos como "um médico", "um dermatologista" ou "um profissional".
3. Sua análise deve ser baseada na escala Norwood-Hamilton fornecida nos critérios abaixo.

IMPORTANTE: Não mencione nomes específicos de medicamentos (ex: Finasterida, Minoxidil).
Foque apenas nas categorias de tratamento: "Indicação Medicamentosa", "Indicação de Transplante Capilar" ou "Necessidade de Consulta Presencial".

Critérios para recomendação:
- "medication": foco em estabilização clínica e melhora da saúde capilar.
- "transplant": foco em restauração cirúrgica de áreas com calvície definitiva.
- "consultation": casos que exigem tricoscopia ou avaliação física imediata.`;

      const prompt = `Analise as seguintes respostas de um paciente e forneça uma avaliação capilar detalhada.

Respostas do paciente:
- Faixa etária: ${input.answers.age}
- Duração da queda: ${input.answers.duration}
- Padrão de queda: ${input.answers.pattern}
- Densidade atual: ${input.answers.density}
- Histórico familiar: ${input.answers.family}
- Tratamentos anteriores: ${input.answers.tried}
- Objetivo principal: ${input.answers.goal}

Responda em JSON com a estrutura exata:
{
  "norwoodGrade": <número de 1 a 7>,
  "recommendation": <"medication" | "transplant" | "consultation">,
  "analysis": "<análise detalhada em markdown, 3-4 parágrafos, em português, focando na progressão clínica sem citar drogas específicas>",
  "nextSteps": "<próximos passos recomendados em markdown, em português, orientando sobre os tipos de tratamento indicados>"
}

Critérios para norwoodGrade:
- 1-2: calvície leve, apenas entradas iniciais
- 3: entradas marcadas e/ou início de rarefação no topo
- 4: entradas avançadas e rarefação moderada no topo
- 5: calvície avançada com faixa de separação
- 6-7: calvície severa a total

Critérios para recommendation:
- "medication": grau 1-3, foco em estabilização clínica
- "transplant": grau 4-7 ou rarefação acentuada onde a restauração cirúrgica é necessária
- "consultation": casos que exigem tricoscopia ou avaliação física imediata`;

      const response = await invokeLLM({
        messages: [
          {
            role: "system" as const,
            content: "Você é um cirurgião plástico com especialização em transplante capilar e tratamentos para calvície. Você NUNCA cita nomes de medicamentos específicos, tratando-os apenas como 'terapia medicamentosa' ou 'tratamento clínico'. Responda sempre em JSON válido."
          },
          { role: "user" as const, content: prompt },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "assessment_result",
            strict: true,
            schema: {
              type: "object",
              properties: {
                norwoodGrade: { type: "integer" },
                recommendation: { type: "string" },
                analysis: { type: "string" },
                nextSteps: { type: "string" },
              },
              required: ["norwoodGrade", "recommendation", "analysis", "nextSteps"],
              additionalProperties: false,
            },
          },
        },
      });

      const rawContent = response.choices[0]?.message?.content;
      if (!rawContent) {
        console.error("[Assessment] No content in LLM response:", response);
        throw new Error("No response from AI");
      }

      const content = typeof rawContent === "string" ? rawContent : JSON.stringify(rawContent);

      try {
        const result = JSON.parse(content);
        return result as {
          norwoodGrade: number;
          recommendation: "medication" | "transplant" | "consultation";
          analysis: string;
          nextSteps: string;
        };
      } catch (e) {
        console.error("[Assessment] Failed to parse AI response as JSON:", content);
        throw e;
      }
    }),

  save: protectedProcedure
    .input(z.object({
      answers: z.record(z.string(), z.string()),
      norwoodGrade: z.number(),
      recommendation: z.enum(["medication", "transplant", "consultation"]),
      analysis: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      const [result] = await db.insert(hairAssessments).values({
        userId: ctx.user.id,
        answers: input.answers,
        norwoodGrade: input.norwoodGrade,
        recommendation: input.recommendation,
        aiAnalysis: input.analysis,
      });
      return { success: true, id: result.insertId };
    }),

  myAssessments: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];
    return db.select().from(hairAssessments)
      .where(eq(hairAssessments.userId, ctx.user.id))
      .orderBy(desc(hairAssessments.createdAt));
  }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      const [assessment] = await db.select().from(hairAssessments).where(eq(hairAssessments.id, input.id));
      if (!assessment) throw new Error("Assessment not found");

      // Check access: must be the owner or an admin
      if (assessment.userId !== ctx.user.id && ctx.user.role !== "admin") {
        throw new Error("Forbidden");
      }

      return assessment;
    }),
});

// ─── Appointments Router ──────────────────────────────────────────────────────
import { createCheckoutSession } from "./_core/stripe";

const appointmentsRouter = router({
  schedule: protectedProcedure
    .input(z.object({
      type: z.enum(["online_consultation", "presential_consultation", "annual_plan"]),
      scheduledAt: z.string(),
      notes: z.string().optional(),
      assessmentId: z.number().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      // Get doctor (admin user)
      const adminUsers = await db.select().from(users).where(eq(users.role, "admin")).limit(1);
      const doctorId = adminUsers[0]?.id ?? 1;

      // Define prices in cents
      const prices: Record<string, number> = {
        online_consultation: 49000,
        presential_consultation: 89000,
        annual_plan: 99900,
      };

      const [insertResult] = await db.insert(appointments).values({
        patientId: ctx.user.id,
        doctorId,
        type: input.type,
        scheduledAt: new Date(input.scheduledAt),
        notes: input.notes,
        assessmentId: input.assessmentId,
        status: "pending",
        paymentStatus: "pending",
      });

      const appointmentId = (insertResult as any).insertId;

      // Create Stripe session
      const { url, sessionId } = await createCheckoutSession({
        userId: ctx.user.id,
        userEmail: ctx.user.email ?? "",
        appointmentId,
        appointmentType: input.type,
        amount: prices[input.type] || 49000,
      });

      // Update appointment with session ID
      if (sessionId) {
        await db.update(appointments)
          .set({ stripeSessionId: sessionId })
          .where(eq(appointments.id, appointmentId));
      }

      return { success: true, checkoutUrl: url };
    }),

  myAppointments: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];
    return db.select().from(appointments)
      .where(eq(appointments.patientId, ctx.user.id))
      .orderBy(desc(appointments.scheduledAt));
  }),

  // Doctor: all appointments
  allAppointments: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];
    if (ctx.user.role !== "admin") throw new Error("Forbidden");
    return db.select().from(appointments).orderBy(desc(appointments.scheduledAt));
  }),

  updateStatus: protectedProcedure
    .input(z.object({
      id: z.number(),
      status: z.enum(["pending", "confirmed", "completed", "cancelled"]),
      meetingLink: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") throw new Error("Forbidden");
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      await db.update(appointments)
        .set({ status: input.status, meetingLink: input.meetingLink })
        .where(eq(appointments.id, input.id));

      // Notify patient
      const [appt] = await db.select().from(appointments).where(eq(appointments.id, input.id));
      if (appt) {
        const statusMsg: Record<string, string> = {
          confirmed: "Sua consulta foi confirmada pelo médico!",
          completed: "Sua consulta foi concluída.",
          cancelled: "Sua consulta foi cancelada. Entre em contato para reagendar.",
        };
        if (statusMsg[input.status]) {
          await db.insert(notifications).values({
            userId: appt.patientId,
            title: statusMsg[input.status],
            message: input.meetingLink ? `Link da consulta: ${input.meetingLink}` : "",
            type: "appointment",
            relatedId: input.id,
          });
        }
      }
      return { success: true };
    }),
});

// ─── Prescriptions Router ─────────────────────────────────────────────────────
const prescriptionsRouter = router({
  create: protectedProcedure
    .input(z.object({
      patientId: z.number(),
      consultationId: z.number(),
      medications: z.array(z.object({
        name: z.string(),
        dosage: z.string(),
        instructions: z.string(),
        duration: z.string(),
      })),
      instructions: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") throw new Error("Forbidden");
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      const validUntil = new Date();
      validUntil.setDate(validUntil.getDate() + 30);

      await db.insert(prescriptions).values({
        consultationId: input.consultationId,
        patientId: input.patientId,
        doctorId: ctx.user.id,
        medications: input.medications,
        instructions: input.instructions,
        validUntil,
      });

      await db.insert(notifications).values({
        userId: input.patientId,
        title: "Nova receita médica disponível",
        message: "O médico emitiu uma receita digital para você. Acesse sua área do paciente.",
        type: "prescription",
      });

      return { success: true };
    }),

  myPrescriptions: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];
    return db.select().from(prescriptions)
      .where(eq(prescriptions.patientId, ctx.user.id))
      .orderBy(desc(prescriptions.createdAt));
  }),

  patientPrescriptions: protectedProcedure
    .input(z.object({ patientId: z.number() }))
    .query(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") throw new Error("Forbidden");
      const db = await getDb();
      if (!db) return [];
      return db.select().from(prescriptions)
        .where(eq(prescriptions.patientId, input.patientId))
        .orderBy(desc(prescriptions.createdAt));
    }),
});

// ─── Exams Router ─────────────────────────────────────────────────────────────
const examsRouter = router({
  requestExam: protectedProcedure
    .input(z.object({
      patientId: z.number(),
      consultationId: z.number(),
      exams: z.array(z.object({ name: z.string(), instructions: z.string().optional() })),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") throw new Error("Forbidden");
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      await db.insert(examRequests).values({
        consultationId: input.consultationId,
        patientId: input.patientId,
        doctorId: ctx.user.id,
        exams: input.exams,
        notes: input.notes,
        status: "pending",
      });

      await db.insert(notifications).values({
        userId: input.patientId,
        title: "Pedido de exames disponível",
        message: "O médico solicitou exames. Realize os exames e faça o upload dos resultados na plataforma.",
        type: "exam_request",
      });

      return { success: true };
    }),

  myExamRequests: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];
    return db.select().from(examRequests)
      .where(eq(examRequests.patientId, ctx.user.id))
      .orderBy(desc(examRequests.createdAt));
  }),

  uploadResult: protectedProcedure
    .input(z.object({
      examRequestId: z.number(),
      fileName: z.string(),
      fileData: z.string(), // base64
      mimeType: z.string(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      const buffer = Buffer.from(input.fileData, "base64");
      const fileKey = `exam-results/${ctx.user.id}/${nanoid()}-${input.fileName}`;
      const { url } = await storagePut(fileKey, buffer, input.mimeType);

      await db.insert(examResults).values({
        examRequestId: input.examRequestId,
        patientId: ctx.user.id,
        fileName: input.fileName,
        fileUrl: url,
        fileKey,
        mimeType: input.mimeType,
        notes: input.notes,
      });

      await db.update(examRequests)
        .set({ status: "uploaded" })
        .where(eq(examRequests.id, input.examRequestId));

      // Notify doctor
      const adminUsers = await db.select().from(users).where(eq(users.role, "admin")).limit(1);
      if (adminUsers[0]) {
        await db.insert(notifications).values({
          userId: adminUsers[0].id,
          title: "Resultado de exame enviado",
          message: `O paciente ${ctx.user.name} enviou o resultado do exame solicitado.`,
          type: "exam_result",
          relatedId: input.examRequestId,
        });
        await notifyOwner({
          title: "Exame enviado pelo paciente",
          content: `${ctx.user.name} enviou o resultado do exame. Acesse a plataforma para visualizar.`,
        });
      }

      return { success: true, url };
    }),

  myExamResults: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];
    return db.select().from(examResults)
      .where(eq(examResults.patientId, ctx.user.id))
      .orderBy(desc(examResults.createdAt));
  }),

  patientExamRequests: protectedProcedure
    .input(z.object({ patientId: z.number() }))
    .query(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") throw new Error("Forbidden");
      const db = await getDb();
      if (!db) return [];
      return db.select().from(examRequests)
        .where(eq(examRequests.patientId, input.patientId))
        .orderBy(desc(examRequests.createdAt));
    }),

  patientExamResults: protectedProcedure
    .input(z.object({ patientId: z.number() }))
    .query(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") throw new Error("Forbidden");
      const db = await getDb();
      if (!db) return [];
      return db.select().from(examResults)
        .where(eq(examResults.patientId, input.patientId))
        .orderBy(desc(examResults.createdAt));
    }),
});

// ─── Notifications Router ─────────────────────────────────────────────────────
const notificationsRouter = router({
  myNotifications: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];
    return db.select().from(notifications)
      .where(eq(notifications.userId, ctx.user.id))
      .orderBy(desc(notifications.createdAt))
      .limit(50);
  }),

  markRead: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      await db.update(notifications)
        .set({ read: true })
        .where(and(eq(notifications.id, input.id), eq(notifications.userId, ctx.user.id)));
      return { success: true };
    }),

  markAllRead: protectedProcedure.mutation(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");
    await db.update(notifications)
      .set({ read: true })
      .where(eq(notifications.userId, ctx.user.id));
    return { success: true };
  }),
});

// ─── Patients Router (doctor only) ───────────────────────────────────────────
const patientsRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.role !== "admin") throw new Error("Forbidden");
    const db = await getDb();
    if (!db) return [];
    return db.select().from(users).where(eq(users.role, "user")).orderBy(desc(users.createdAt));
  }),

  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") throw new Error("Forbidden");
      const db = await getDb();
      if (!db) return null;
      const [user] = await db.select().from(users).where(eq(users.id, input.id));
      return user ?? null;
    }),
});

// ─── Consultations Router ─────────────────────────────────────────────────────
const consultationsRouter = router({
  create: protectedProcedure
    .input(z.object({
      appointmentId: z.number(),
      patientId: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") throw new Error("Forbidden");
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      await db.insert(consultations).values({
        appointmentId: input.appointmentId,
        patientId: input.patientId,
        doctorId: ctx.user.id,
        status: "in_progress",
      });
      return { success: true };
    }),

  myConsultations: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];
    return db.select().from(consultations)
      .where(eq(consultations.patientId, ctx.user.id))
      .orderBy(desc(consultations.createdAt));
  }),
});

// ─── Profile Router ───────────────────────────────────────────────────────────
const profileRouter = router({
  update: protectedProcedure
    .input(z.object({
      phone: z.string().optional(),
      dateOfBirth: z.string().optional(),
      gender: z.enum(["male", "female", "other"]).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      await db.update(users)
        .set(input)
        .where(eq(users.id, ctx.user.id));
      return { success: true };
    }),
});

// ─── App Router ───────────────────────────────────────────────────────────────
export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  assessment: assessmentRouter,
  appointments: appointmentsRouter,
  prescriptions: prescriptionsRouter,
  exams: examsRouter,
  notifications: notificationsRouter,
  patients: patientsRouter,
  consultations: consultationsRouter,
  profile: profileRouter,
});

export type AppRouter = typeof appRouter;
