import { pgTable, text, timestamp, boolean, serial, integer, date, jsonb } from 'drizzle-orm/pg-core'

// --- Credential practice exam attempts

export type DomainScore = { d: number; correct: number; total: number }

export const examAttempts = pgTable('exam_attempts', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  exam: text('exam').notNull(),
  correct: integer('correct').notNull(),
  total: integer('total').notNull(),
  fullExam: boolean('fullExam').notNull(),
  domainScores: jsonb('domainScores').$type<DomainScore[]>().notNull(),
  durationSec: integer('durationSec'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

// --- Better Auth required tables (camelCase columns match Better Auth defaults)

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  role: text('role').notNull().default('user'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

// --- Training records

export const trainees = pgTable('trainees', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  name: text('name').notNull(),
  company: text('company'),
  employeeId: text('employeeId'),
  email: text('email'),
  phone: text('phone'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const certifications = pgTable('certifications', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  traineeId: integer('traineeId').notNull(),
  title: text('title').notNull(),
  provider: text('provider'),
  certNumber: text('certNumber'),
  issuedOn: date('issuedOn', { mode: 'string' }).notNull(),
  expiresOn: date('expiresOn', { mode: 'string' }),
  verifyCode: text('verifyCode').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const checkIns = pgTable('check_ins', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  certificationId: integer('certificationId').notNull(),
  site: text('site'),
  status: text('status').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})
