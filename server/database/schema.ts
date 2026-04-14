/* eslint-disable */
/** auto generated, do not edit */
import { pgTable, index, pgPolicy, uuid, varchar, integer, doublePrecision, text, foreignKey, jsonb, date, customType } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const userProfile = customType<{
  data: string;
  driverData: string;
}>({
  dataType() {
    return 'user_profile';
  },
  toDriver(value: string) {
    return sql`ROW(${value})::user_profile`;
  },
  fromDriver(value: string) {
    const [userId] = value.slice(1, -1).split(',');
    return userId.trim();
  },
});

export type FileAttachment = {
  bucket_id: string;
  file_path: string;
};

export const fileAttachment = customType<{
  data: FileAttachment;
  driverData: string;
}>({
  dataType() {
    return 'file_attachment';
  },
  toDriver(value: FileAttachment) {
    return sql`ROW(${value.bucket_id},${value.file_path})::file_attachment`;
  },
  fromDriver(value: string): FileAttachment {
    const [bucketId, filePath] = value.slice(1, -1).split(',');
    return { bucket_id: bucketId.trim(), file_path: filePath.trim() };
  },
});

/** Escape single quotes in SQL string literals */
function escapeLiteral(str: string): string {
  return `'${str.replace(/'/g, "''")}'`;
}

export const userProfileArray = customType<{
  data: string[];
  driverData: string;
}>({
  dataType() {
    return 'user_profile[]';
  },
  toDriver(value: string[]) {
    if (!value || value.length === 0) {
      return sql`'{}'::user_profile[]`;
    }
    const elements = value.map(id => `ROW(${escapeLiteral(id)})::user_profile`).join(',');
    return sql.raw(`ARRAY[${elements}]::user_profile[]`);
  },
  fromDriver(value: string): string[] {
    if (!value || value === '{}') return [];
    const inner = value.slice(1, -1);
    const matches = inner.match(/\([^)]*\)/g) || [];
    return matches.map(m => m.slice(1, -1).split(',')[0].trim());
  },
});

export const fileAttachmentArray = customType<{
  data: FileAttachment[];
  driverData: string;
}>({
  dataType() {
    return 'file_attachment[]';
  },
  toDriver(value: FileAttachment[]) {
    if (!value || value.length === 0) {
      return sql`'{}'::file_attachment[]`;
    }
    const elements = value.map(f =>
      `ROW(${escapeLiteral(f.bucket_id)},${escapeLiteral(f.file_path)})::file_attachment`
    ).join(',');
    return sql.raw(`ARRAY[${elements}]::file_attachment[]`);
  },
  fromDriver(value: string): FileAttachment[] {
    if (!value || value === '{}') return [];
    const inner = value.slice(1, -1);
    const matches = inner.match(/\([^)]*\)/g) || [];
    return matches.map(m => {
      const [bucketId, filePath] = m.slice(1, -1).split(',');
      return { bucket_id: bucketId.trim(), file_path: filePath.trim() };
    });
  },
});

export const customTimestamptz = customType<{
  data: Date;
  driverData: string;
  config: { precision?: number};
}>({
  dataType(config) {
    const precision = typeof config?.precision !== 'undefined'
      ? ` (${config.precision})`
      : '';
    return `timestamptz${precision}`;
  },
  toDriver(value: Date | string | number){
    if(value == null) return value as any;
    if (typeof value === 'number') {
      return new Date(value).toISOString();
    }
    if(typeof value === 'string') {
      return value;
    }
    if (value instanceof Date) {
      return value.toISOString();
    }
    throw new Error('Invalid timestamp value');
  },
  fromDriver(value: string | Date): Date {
    if(value instanceof Date) return value;
    return new Date(value);
  },
});

export const kols = pgTable("kols", {
  id: uuid().defaultRandom().notNull(),
  nickname: varchar({ length: 255 }).notNull(),
  realName: varchar("real_name", { length: 255 }),
  platform: varchar({ length: 255 }).notNull(),
  kolType: varchar("kol_type", { length: 255 }).notNull(),
  fansCount: integer("fans_count").default(0),
  engagementRate: doublePrecision("engagement_rate").default(0),
  quotePrice: integer("quote_price").default(0),
  accountStatus: varchar("account_status", { length: 255 }).default('活跃'),
  avatar: text(),
  tags: text().array(),
  // System field: Creation time (auto-filled, do not modify)
  createdAt: customTimestamptz('_created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  // System field: Creator (auto-filled, do not modify)
  createdBy: userProfile("_created_by"),
  // System field: Update time (auto-filled, do not modify)
  updatedAt: customTimestamptz('_updated_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  // System field: Updater (auto-filled, do not modify)
  updatedBy: userProfile("_updated_by"),
}, (table) => [
  index("idx_kols_account_status").using("btree", table.accountStatus.asc().nullsLast().op("text_ops")),
  index("idx_kols_kol_type").using("btree", table.kolType.asc().nullsLast().op("text_ops")),
  index("idx_kols_platform").using("btree", table.platform.asc().nullsLast().op("text_ops")),
  pgPolicy("service_role_bypass_policy", { as: "permissive", for: "all", to: ["service_role_workspace_aadjzzlziqkkw"], using: sql`true` }),
  pgPolicy("修改全部数据", { as: "permissive", for: "all", to: ["authenticated_workspace_aadjzzlziqkkw"] }),
  pgPolicy("查看全部数据", { as: "permissive", for: "select", to: ["anon_workspace_aadjzzlziqkkw", "authenticated_workspace_aadjzzlziqkkw"] }),
  pgPolicy("修改本人数据", { as: "permissive", for: "all", to: ["authenticated_workspace_aadjzzlziqkkw"] }),
]);

export const kolProfiles = pgTable("kol_profiles", {
  id: uuid().defaultRandom().notNull(),
  kolId: uuid("kol_id").notNull(),
  bio: text(),
  verifiedType: varchar("verified_type", { length: 255 }),
  contentCategories: text("content_categories").array(),
  contentFormat: varchar("content_format", { length: 255 }),
  region: varchar({ length: 255 }),
  // System field: Creation time (auto-filled, do not modify)
  createdAt: customTimestamptz('_created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  // System field: Creator (auto-filled, do not modify)
  createdBy: userProfile("_created_by"),
  // System field: Update time (auto-filled, do not modify)
  updatedAt: customTimestamptz('_updated_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  // System field: Updater (auto-filled, do not modify)
  updatedBy: userProfile("_updated_by"),
}, (table) => [
  index("idx_kol_profiles_kol_id").using("btree", table.kolId.asc().nullsLast().op("uuid_ops")),
  foreignKey({
    columns: [table.kolId],
    foreignColumns: [kols.id],
    name: "kol_profiles_kol_id_fkey"
  }).onDelete("cascade"),
  pgPolicy("service_role_bypass_policy", { as: "permissive", for: "all", to: ["service_role_workspace_aadjzzlziqkkw"], using: sql`true` }),
  pgPolicy("修改全部数据", { as: "permissive", for: "all", to: ["authenticated_workspace_aadjzzlziqkkw"] }),
  pgPolicy("查看全部数据", { as: "permissive", for: "select", to: ["anon_workspace_aadjzzlziqkkw", "authenticated_workspace_aadjzzlziqkkw"] }),
  pgPolicy("修改本人数据", { as: "permissive", for: "all", to: ["authenticated_workspace_aadjzzlziqkkw"] }),
]);

export const kolMetrics = pgTable("kol_metrics", {
  id: uuid().defaultRandom().notNull(),
  kolId: uuid("kol_id").notNull(),
  monthlyPosts: integer("monthly_posts").default(0),
  avgLikes: integer("avg_likes").default(0),
  avgComments: integer("avg_comments").default(0),
  avgSaves: integer("avg_saves").default(0),
  completionRate: doublePrecision("completion_rate").default(0),
  viralContentRatio: doublePrecision("viral_content_ratio").default(0),
  contentKeywords: text("content_keywords").array(),
  // System field: Creation time (auto-filled, do not modify)
  createdAt: customTimestamptz('_created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  // System field: Creator (auto-filled, do not modify)
  createdBy: userProfile("_created_by"),
  // System field: Update time (auto-filled, do not modify)
  updatedAt: customTimestamptz('_updated_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  // System field: Updater (auto-filled, do not modify)
  updatedBy: userProfile("_updated_by"),
}, (table) => [
  index("idx_kol_metrics_kol_id").using("btree", table.kolId.asc().nullsLast().op("uuid_ops")),
  foreignKey({
    columns: [table.kolId],
    foreignColumns: [kols.id],
    name: "kol_metrics_kol_id_fkey"
  }).onDelete("cascade"),
  pgPolicy("service_role_bypass_policy", { as: "permissive", for: "all", to: ["service_role_workspace_aadjzzlziqkkw"], using: sql`true` }),
  pgPolicy("修改全部数据", { as: "permissive", for: "all", to: ["authenticated_workspace_aadjzzlziqkkw"] }),
  pgPolicy("查看全部数据", { as: "permissive", for: "select", to: ["anon_workspace_aadjzzlziqkkw", "authenticated_workspace_aadjzzlziqkkw"] }),
  pgPolicy("修改本人数据", { as: "permissive", for: "all", to: ["authenticated_workspace_aadjzzlziqkkw"] }),
]);

export const kolAudience = pgTable("kol_audience", {
  id: uuid().defaultRandom().notNull(),
  kolId: uuid("kol_id").notNull(),
  /**
   * @type { "18-24": number; "25-34": number; "35+": number }
   */
  ageDistribution: jsonb("age_distribution"),
  /**
   * @type { male: number; female: number; other: number }
   */
  genderRatio: jsonb("gender_ratio"),
  /**
   * @type { tier1: number; tier2: number; tier3: number }
   */
  regionDistribution: jsonb("region_distribution"),
  spendingPower: varchar("spending_power", { length: 255 }),
  interestTags: text("interest_tags").array(),
  // System field: Creation time (auto-filled, do not modify)
  createdAt: customTimestamptz('_created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  // System field: Creator (auto-filled, do not modify)
  createdBy: userProfile("_created_by"),
  // System field: Update time (auto-filled, do not modify)
  updatedAt: customTimestamptz('_updated_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  // System field: Updater (auto-filled, do not modify)
  updatedBy: userProfile("_updated_by"),
}, (table) => [
  index("idx_kol_audience_kol_id").using("btree", table.kolId.asc().nullsLast().op("uuid_ops")),
  foreignKey({
    columns: [table.kolId],
    foreignColumns: [kols.id],
    name: "kol_audience_kol_id_fkey"
  }).onDelete("cascade"),
  pgPolicy("service_role_bypass_policy", { as: "permissive", for: "all", to: ["service_role_workspace_aadjzzlziqkkw"], using: sql`true` }),
  pgPolicy("修改全部数据", { as: "permissive", for: "all", to: ["authenticated_workspace_aadjzzlziqkkw"] }),
  pgPolicy("查看全部数据", { as: "permissive", for: "select", to: ["anon_workspace_aadjzzlziqkkw", "authenticated_workspace_aadjzzlziqkkw"] }),
  pgPolicy("修改本人数据", { as: "permissive", for: "all", to: ["authenticated_workspace_aadjzzlziqkkw"] }),
]);

export const kolCommercial = pgTable("kol_commercial", {
  id: uuid().defaultRandom().notNull(),
  kolId: uuid("kol_id").notNull(),
  pastBrands: text("past_brands").array(),
  preferredCategories: text("preferred_categories").array(),
  availableSlots: text("available_slots"),
  cooperationTypes: text("cooperation_types").array(),
  commissionRate: doublePrecision("commission_rate").default(0),
  // System field: Creation time (auto-filled, do not modify)
  createdAt: customTimestamptz('_created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  // System field: Creator (auto-filled, do not modify)
  createdBy: userProfile("_created_by"),
  // System field: Update time (auto-filled, do not modify)
  updatedAt: customTimestamptz('_updated_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  // System field: Updater (auto-filled, do not modify)
  updatedBy: userProfile("_updated_by"),
}, (table) => [
  index("idx_kol_commercial_kol_id").using("btree", table.kolId.asc().nullsLast().op("uuid_ops")),
  foreignKey({
    columns: [table.kolId],
    foreignColumns: [kols.id],
    name: "kol_commercial_kol_id_fkey"
  }).onDelete("cascade"),
  pgPolicy("service_role_bypass_policy", { as: "permissive", for: "all", to: ["service_role_workspace_aadjzzlziqkkw"], using: sql`true` }),
  pgPolicy("修改全部数据", { as: "permissive", for: "all", to: ["authenticated_workspace_aadjzzlziqkkw"] }),
  pgPolicy("查看全部数据", { as: "permissive", for: "select", to: ["anon_workspace_aadjzzlziqkkw", "authenticated_workspace_aadjzzlziqkkw"] }),
  pgPolicy("修改本人数据", { as: "permissive", for: "all", to: ["authenticated_workspace_aadjzzlziqkkw"] }),
]);

export const campaigns = pgTable("campaigns", {
  id: uuid().defaultRandom().notNull(),
  name: varchar({ length: 255 }).notNull(),
  productId: uuid("product_id"),
  productName: varchar("product_name", { length: 255 }),
  budget: integer().default(0),
  startDate: date("start_date"),
  endDate: date("end_date"),
  description: text(),
  status: varchar({ length: 255 }).default('draft'),
  progress: integer().default(0),
  kolsCount: integer("kols_count").default(0),
  impressions: integer().default(0),
  platform: varchar({ length: 255 }),
  category: varchar({ length: 255 }),
  fee: integer().default(0),
  collections: integer().default(0),
  storeVisits: integer("store_visits").default(0),
  orders: integer().default(0),
  gmv: integer().default(0),
  roi: doublePrecision().default(0),
  postLink: text("post_link"),
  kolIds: uuid("kol_ids").array().default([""]),
  // System field: Creation time (auto-filled, do not modify)
  createdAt: customTimestamptz('_created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  // System field: Creator (auto-filled, do not modify)
  createdBy: userProfile("_created_by"),
  // System field: Update time (auto-filled, do not modify)
  updatedAt: customTimestamptz('_updated_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  // System field: Updater (auto-filled, do not modify)
  updatedBy: userProfile("_updated_by"),
}, (table) => [
  index("idx_campaigns_product_id").using("btree", table.productId.asc().nullsLast().op("uuid_ops")),
  index("idx_campaigns_status").using("btree", table.status.asc().nullsLast().op("text_ops")),
  pgPolicy("service_role_bypass_policy", { as: "permissive", for: "all", to: ["service_role_workspace_aadjzzlziqkkw"], using: sql`true` }),
  pgPolicy("修改全部数据", { as: "permissive", for: "all", to: ["authenticated_workspace_aadjzzlziqkkw"] }),
  pgPolicy("查看全部数据", { as: "permissive", for: "select", to: ["anon_workspace_aadjzzlziqkkw", "authenticated_workspace_aadjzzlziqkkw"] }),
  pgPolicy("修改本人数据", { as: "permissive", for: "all", to: ["authenticated_workspace_aadjzzlziqkkw"] }),
]);

export const campaignKols = pgTable("campaign_kols", {
  id: uuid().defaultRandom().notNull(),
  campaignId: uuid("campaign_id").notNull(),
  kolId: uuid("kol_id").notNull(),
  cooperationType: varchar("cooperation_type", { length: 50 }),
  fee: integer().default(0),
  notes: text(),
  // System field: Creation time (auto-filled, do not modify)
  createdAt: customTimestamptz('_created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  // System field: Creator (auto-filled, do not modify)
  createdBy: userProfile("_created_by"),
  // System field: Update time (auto-filled, do not modify)
  updatedAt: customTimestamptz('_updated_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  // System field: Updater (auto-filled, do not modify)
  updatedBy: userProfile("_updated_by"),
}, (table) => [
  index("idx_campaign_kols_campaign_id").using("btree", table.campaignId.asc().nullsLast().op("uuid_ops")),
  index("idx_campaign_kols_kol_id").using("btree", table.kolId.asc().nullsLast().op("uuid_ops")),
  foreignKey({
    columns: [table.campaignId],
    foreignColumns: [campaigns.id],
    name: "campaign_kols_campaign_id_fkey"
  }).onDelete("cascade"),
  foreignKey({
    columns: [table.kolId],
    foreignColumns: [kols.id],
    name: "campaign_kols_kol_id_fkey"
  }).onDelete("cascade"),
  pgPolicy("service_role_bypass_policy", { as: "permissive", for: "all", to: ["service_role_workspace_aadjzzlziqkkw"], using: sql`true` }),
  pgPolicy("修改全部数据", { as: "permissive", for: "all", to: ["authenticated_workspace_aadjzzlziqkkw"] }),
  pgPolicy("查看全部数据", { as: "permissive", for: "select", to: ["anon_workspace_aadjzzlziqkkw", "authenticated_workspace_aadjzzlziqkkw"] }),
  pgPolicy("修改本人数据", { as: "permissive", for: "all", to: ["authenticated_workspace_aadjzzlziqkkw"] }),
]);

export const kolEvents = pgTable("kol_events", {
  id: uuid().defaultRandom().notNull(),
  kolId: uuid("kol_id").notNull(),
  eventType: varchar("event_type", { length: 100 }),
  eventDate: date("event_date"),
  title: varchar({ length: 255 }),
  description: text(),
  relatedCampaignId: uuid("related_campaign_id"),
  status: varchar({ length: 50 }),
  impact: text(),
  // System field: Creation time (auto-filled, do not modify)
  createdAt: customTimestamptz('_created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  // System field: Creator (auto-filled, do not modify)
  createdBy: userProfile("_created_by"),
  // System field: Update time (auto-filled, do not modify)
  updatedAt: customTimestamptz('_updated_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  // System field: Updater (auto-filled, do not modify)
  updatedBy: userProfile("_updated_by"),
}, (table) => [
  index("idx_kol_events_event_date").using("btree", table.eventDate.asc().nullsLast().op("date_ops")),
  index("idx_kol_events_event_type").using("btree", table.eventType.asc().nullsLast().op("text_ops")),
  index("idx_kol_events_kol_id").using("btree", table.kolId.asc().nullsLast().op("uuid_ops")),
  foreignKey({
    columns: [table.kolId],
    foreignColumns: [kols.id],
    name: "kol_events_kol_id_fkey"
  }).onDelete("cascade"),
  foreignKey({
    columns: [table.relatedCampaignId],
    foreignColumns: [campaigns.id],
    name: "kol_events_related_campaign_id_fkey"
  }).onDelete("set null"),
  pgPolicy("service_role_bypass_policy", { as: "permissive", for: "all", to: ["service_role_workspace_aadjzzlziqkkw"], using: sql`true` }),
  pgPolicy("修改全部数据", { as: "permissive", for: "all", to: ["authenticated_workspace_aadjzzlziqkkw"] }),
  pgPolicy("查看全部数据", { as: "permissive", for: "select", to: ["anon_workspace_aadjzzlziqkkw", "authenticated_workspace_aadjzzlziqkkw"] }),
  pgPolicy("修改本人数据", { as: "permissive", for: "all", to: ["authenticated_workspace_aadjzzlziqkkw"] }),
]);

// table aliases
export const campaignKolsTable = campaignKols;
export const campaignsTable = campaigns;
export const kolAudienceTable = kolAudience;
export const kolCommercialTable = kolCommercial;
export const kolEventsTable = kolEvents;
export const kolMetricsTable = kolMetrics;
export const kolProfilesTable = kolProfiles;
export const kolsTable = kols;
