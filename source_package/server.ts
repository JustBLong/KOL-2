import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Database Setup
const db = new Database("kol_system.db");
db.pragma("journal_mode = WAL");

// Initialize Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS kols (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    avatar TEXT,
    platform TEXT NOT NULL, -- 'douyin', 'xiaohongshu', 'weibo'
    platform_id TEXT,
    category TEXT,
    fans_count INTEGER,
    engagement_rate REAL,
    avg_interaction INTEGER,
    cpe REAL,
    quote_price INTEGER,
    tags TEXT, -- JSON array
    tier TEXT, -- 'KOL', 'KOC', 'Amateur'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    image TEXT,
    price INTEGER,
    category TEXT,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS campaigns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    product_id INTEGER,
    budget INTEGER,
    start_date DATETIME,
    end_date DATETIME,
    description TEXT,
    status TEXT DEFAULT 'draft', -- 'draft', 'active', 'completed'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS campaign_kols (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    campaign_id INTEGER,
    kol_id INTEGER,
    status TEXT DEFAULT 'invited', -- 'invited', 'accepted', 'content_submitted', 'published', 'paid'
    content_link TEXT,
    content_views INTEGER DEFAULT 0,
    content_likes INTEGER DEFAULT 0,
    content_comments INTEGER DEFAULT 0,
    commission_paid INTEGER DEFAULT 0,
    FOREIGN KEY(campaign_id) REFERENCES campaigns(id),
    FOREIGN KEY(kol_id) REFERENCES kols(id)
  );
`);

// Seed data if empty
const kolCount = db.prepare("SELECT count(*) as count FROM kols").get() as { count: number };
if (kolCount.count === 0) {
  // ... (existing KOL seeding logic) ...
  const insertKol = db.prepare(`
    INSERT INTO kols (name, platform, category, fans_count, engagement_rate, avg_interaction, cpe, quote_price, tags, tier)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const categories = ["Beauty", "Food", "Tech", "Fashion", "Travel", "Parenting"];
  const platforms = ["Xiaohongshu", "Douyin", "Weibo"];
  const tiers = ["KOL", "KOC", "Amateur"];

  for (let i = 0; i < 50; i++) {
    const platform = platforms[Math.floor(Math.random() * platforms.length)];
    const category = categories[Math.floor(Math.random() * categories.length)];
    const tier = tiers[Math.floor(Math.random() * tiers.length)];
    
    let fans = 0;
    if (tier === 'KOL') fans = 1000000 + Math.floor(Math.random() * 5000000);
    else if (tier === 'KOC') fans = 50000 + Math.floor(Math.random() * 450000);
    else fans = 1000 + Math.floor(Math.random() * 49000);

    const engagement = Math.random() * 0.15;
    const avgInteraction = Math.floor(fans * engagement * 0.1);
    const quote = Math.floor(fans * 0.05);
    const cpe = quote / avgInteraction;

    insertKol.run(
      `Influencer ${i + 1}`,
      platform,
      category,
      fans,
      engagement,
      avgInteraction,
      cpe,
      quote,
      JSON.stringify([category, "Lifestyle", "Trending"]),
      tier
    );
  }
}

const productCount = db.prepare("SELECT count(*) as count FROM products").get() as { count: number };
if (productCount.count === 0) {
  const insertProduct = db.prepare(`
    INSERT INTO products (name, price, category, description)
    VALUES (?, ?, ?, ?)
  `);
  
  insertProduct.run("Summer Sunscreen SPF50", 129, "Beauty", "High protection sunscreen for summer.");
  insertProduct.run("Wireless Noise Cancelling Headphones", 899, "Tech", "Immersive sound experience.");
  insertProduct.run("Organic Fruit Snacks", 29, "Food", "Healthy snacks for kids.");
  insertProduct.run("Designer Tote Bag", 2999, "Fashion", "Stylish and spacious.");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/kols", (req, res) => {
    // ... (existing logic) ...
    const { category, platform, tier, search } = req.query;
    let query = "SELECT * FROM kols WHERE 1=1";
    const params: any[] = [];

    if (category) {
      query += " AND category = ?";
      params.push(category);
    }
    if (platform) {
      query += " AND platform = ?";
      params.push(platform);
    }
    if (tier) {
      query += " AND tier = ?";
      params.push(tier);
    }
    if (search) {
      query += " AND name LIKE ?";
      params.push(`%${search}%`);
    }

    query += " ORDER BY fans_count DESC LIMIT 100";
    const kols = db.prepare(query).all(...params);
    res.json(kols);
  });

  app.post("/api/kols/scrape", (req, res) => {
    const { url } = req.body;
    // Mock scraping logic
    const mockData = {
      name: "Scraped User " + Math.floor(Math.random() * 1000),
      platform: url.includes("xiaohongshu") ? "Xiaohongshu" : url.includes("douyin") ? "Douyin" : "Weibo",
      category: "Beauty",
      fans_count: Math.floor(Math.random() * 500000),
      engagement_rate: Math.random() * 0.1,
      quote_price: Math.floor(Math.random() * 10000),
      tier: "KOC"
    };
    res.json(mockData);
  });
  
  app.post("/api/kols", (req, res) => {
    const { name, platform, category, fans_count, engagement_rate, quote_price, tier } = req.body;
    const stmt = db.prepare(`
      INSERT INTO kols (name, platform, category, fans_count, engagement_rate, quote_price, tier, avg_interaction, cpe)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    // Simple calc for missing fields
    const avg_interaction = Math.floor(fans_count * engagement_rate * 0.1);
    const cpe = avg_interaction > 0 ? quote_price / avg_interaction : 0;
    
    const info = stmt.run(name, platform, category, fans_count, engagement_rate, quote_price, tier, avg_interaction, cpe);
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/kols/:id", (req, res) => {
    const kol = db.prepare("SELECT * FROM kols WHERE id = ?").get(req.params.id);
    if (kol) res.json(kol);
    else res.status(404).json({ error: "KOL not found" });
  });

  app.get("/api/products", (req, res) => {
    const products = db.prepare("SELECT * FROM products ORDER BY created_at DESC").all();
    res.json(products);
  });

  app.post("/api/products", (req, res) => {
    const { name, price, category, description } = req.body;
    const stmt = db.prepare("INSERT INTO products (name, price, category, description) VALUES (?, ?, ?, ?)");
    const info = stmt.run(name, price, category, description);
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/stats", (req, res) => {
    // ... (existing logic) ...
    const totalKols = db.prepare("SELECT count(*) as count FROM kols").get() as { count: number };
    const totalFans = db.prepare("SELECT sum(fans_count) as total FROM kols").get() as { total: number };
    const avgCpe = db.prepare("SELECT avg(cpe) as avg FROM kols").get() as { avg: number };
    const distribution = db.prepare("SELECT platform, count(*) as count FROM kols GROUP BY platform").all();

    res.json({
      totalKols: totalKols.count,
      totalReach: totalFans.total,
      avgCpe: avgCpe.avg,
      distribution
    });
  });

  app.get("/api/campaigns", (req, res) => {
    const campaigns = db.prepare(`
      SELECT c.*, p.name as product_name 
      FROM campaigns c 
      LEFT JOIN products p ON c.product_id = p.id 
      ORDER BY c.created_at DESC
    `).all();
    res.json(campaigns);
  });

  app.post("/api/campaigns", (req, res) => {
    const { name, product_id, budget, start_date, end_date, description } = req.body;
    const stmt = db.prepare(`
      INSERT INTO campaigns (name, product_id, budget, start_date, end_date, description)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(name, product_id, budget, start_date, end_date, description);
    res.json({ id: info.lastInsertRowid });
  });


  app.post("/api/match", (req, res) => {
    const { category, budget, platform, minFans, maxFans } = req.body;
    
    let query = "SELECT * FROM kols WHERE 1=1";
    const params: any[] = [];

    if (category) {
      query += " AND category = ?";
      params.push(category);
    }
    if (platform) {
      query += " AND platform = ?";
      params.push(platform);
    }
    if (minFans) {
      query += " AND fans_count >= ?";
      params.push(minFans);
    }
    if (maxFans) {
      query += " AND fans_count <= ?";
      params.push(maxFans);
    }
    if (budget) {
      query += " AND quote_price <= ?";
      params.push(budget);
    }

    // Scoring algorithm: 
    // Score = (Engagement Rate * 100) + (1 / CPE * 100) + (Fans / 10000)
    // We'll just order by a simplified score for now
    query += " ORDER BY (engagement_rate * 1000 + fans_count / 1000) DESC LIMIT 20";

    const matches = db.prepare(query).all(...params);
    res.json(matches);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production static serving (placeholder)
    app.use(express.static(path.join(__dirname, "dist")));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
