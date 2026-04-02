import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  boolean,
  json,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  phone: varchar("phone", { length: 32 }),
  dateOfBirth: varchar("dateOfBirth", { length: 20 }),
  gender: mysqlEnum("gender", ["male", "female", "other"]),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Avaliações capilares feitas pelo usuário
export const hairAssessments = mysqlTable("hair_assessments", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  answers: json("answers").notNull(), // respostas do questionário
  norwoodGrade: int("norwoodGrade"), // grau 1-7 da escala Norwood
  aiAnalysis: text("aiAnalysis"), // análise completa da IA
  recommendation: mysqlEnum("recommendation", ["medication", "transplant", "consultation"]),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type HairAssessment = typeof hairAssessments.$inferSelect;
export type InsertHairAssessment = typeof hairAssessments.$inferInsert;

// Agendamentos de consultas
export const appointments = mysqlTable("appointments", {
  id: int("id").autoincrement().primaryKey(),
  patientId: int("patientId").notNull(),
  doctorId: int("doctorId").notNull(),
  type: mysqlEnum("type", ["online_consultation", "presential_consultation", "annual_plan"]).notNull(),
  status: mysqlEnum("status", ["pending", "confirmed", "completed", "cancelled"]).default("pending").notNull(),
  paymentStatus: mysqlEnum("paymentStatus", ["pending", "paid", "failed"]).default("pending").notNull(),
  stripeSessionId: varchar("stripeSessionId", { length: 255 }),
  scheduledAt: timestamp("scheduledAt").notNull(),
  notes: text("notes"),
  meetingLink: varchar("meetingLink", { length: 512 }),
  assessmentId: int("assessmentId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = typeof appointments.$inferInsert;

// Consultas (sessão de consulta com dados clínicos)
export const consultations = mysqlTable("consultations", {
  id: int("id").autoincrement().primaryKey(),
  appointmentId: int("appointmentId").notNull(),
  patientId: int("patientId").notNull(),
  doctorId: int("doctorId").notNull(),
  clinicalNotes: text("clinicalNotes"),
  diagnosis: text("diagnosis"),
  status: mysqlEnum("status", ["in_progress", "completed"]).default("in_progress").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Consultation = typeof consultations.$inferSelect;
export type InsertConsultation = typeof consultations.$inferInsert;

// Receitas digitais
export const prescriptions = mysqlTable("prescriptions", {
  id: int("id").autoincrement().primaryKey(),
  consultationId: int("consultationId").notNull(),
  patientId: int("patientId").notNull(),
  doctorId: int("doctorId").notNull(),
  medications: json("medications").notNull(), // [{name, dosage, instructions, duration}]
  instructions: text("instructions"),
  validUntil: timestamp("validUntil"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Prescription = typeof prescriptions.$inferSelect;
export type InsertPrescription = typeof prescriptions.$inferInsert;

// Pedidos de exames
export const examRequests = mysqlTable("exam_requests", {
  id: int("id").autoincrement().primaryKey(),
  consultationId: int("consultationId").notNull(),
  patientId: int("patientId").notNull(),
  doctorId: int("doctorId").notNull(),
  exams: json("exams").notNull(), // [{name, instructions}]
  notes: text("notes"),
  status: mysqlEnum("status", ["pending", "uploaded", "reviewed"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ExamRequest = typeof examRequests.$inferSelect;
export type InsertExamRequest = typeof examRequests.$inferInsert;

// Resultados de exames enviados pelo paciente
export const examResults = mysqlTable("exam_results", {
  id: int("id").autoincrement().primaryKey(),
  examRequestId: int("examRequestId").notNull(),
  patientId: int("patientId").notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileUrl: varchar("fileUrl", { length: 1024 }).notNull(),
  fileKey: varchar("fileKey", { length: 512 }).notNull(),
  mimeType: varchar("mimeType", { length: 128 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ExamResult = typeof examResults.$inferSelect;
export type InsertExamResult = typeof examResults.$inferInsert;

// Notificações
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  type: mysqlEnum("type", ["appointment", "exam_request", "exam_result", "prescription", "general"]).notNull(),
  read: boolean("read").default(false).notNull(),
  relatedId: int("relatedId"), // ID do recurso relacionado
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;
