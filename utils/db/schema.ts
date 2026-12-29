import { integer, varchar, pgTable, text, jsonb, serial, timestamp, boolean } from "drizzle-orm/pg-core";

// Users' table
export const Users = pgTable("users", {
    id: serial("id").primaryKey(),
    email: varchar('email', {length: 255}).notNull().unique(),
    name: varchar("lastName", {length: 255}).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Reports' table
export const Reports = pgTable("reports", {
    id: serial("id").primaryKey(),
    userId: integer("user_id").references(() => Users.id).notNull(),
    location: text("location").notNull(),
    wasteType: varchar("waste_type", {length: 255}).notNull(),
    amount: varchar("amount").notNull(),
    imageUrl: text("image_url"),
    verificationResult: jsonb("verification_result"),
    status: varchar("status").notNull().default("pending"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
    collectorID: integer("collector_id").references(() => Users.id).notNull(),
});

// Rewards' table 
export const Rewards = pgTable("reward", {
    id: serial("id").primaryKey(),
    userId: integer("user_id").references(() => Users.id).notNull(),
    points: integer('points').notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
    isAvailable: boolean("is_available").notNull().default(true),
    description: text("description"),
    name: varchar("name", {length: 255}).notNull(),
    collectionInfo: text("character_info").notNull(),
});

// Collected Waste table
export const CollectedWastes = pgTable("collected_wastes", {
    id: serial("id").primaryKey(),
    reportId: integer("report_id").references(() => Reports.id).notNull(),
    collectorId: integer("collector_id").references(() => Users.id).notNull(),
    collectedTime: timestamp("collected_time").notNull().defaultNow(),
    status: varchar("status", {length: 255}).notNull().default("collected"),
});

// Notification table
export const Notifications = pgTable("notifications", {
    id: serial("id").primaryKey(),
    userId: integer("user_id").references(() => Users.id).notNull(),
    message: text("message").notNull(),
    type: varchar("type", {length: 50}).notNull(),
    isRead: boolean("is_read").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Transaction table 
export const Transactions = pgTable("transactions", {
    id: serial("id").primaryKey(),
    userId: integer("user_id").references(() => Users.id).notNull(),
    type: varchar("type", {length: 20}).notNull(),
    amount: integer("amount").notNull(),
    description: text("description").notNull(),
    date: timestamp("date").notNull().defaultNow(),
});