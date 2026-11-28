/**
 * src/lib/worksStore.ts
 * ─────────────────────
 * Unified store for completed work showcase items (Hamara Kaam).
 * Works seamlessly with Supabase when configured, or persistent JSON file
 * storage during local development/mock mode.
 */

import fs from "node:fs";
import path from "node:path";
import { getServiceClient } from "@/lib/supabase/server";

export interface WorkItem {
  id: string;
  title: string;
  category: string;
  description: string;
  before_image?: string | null;
  after_image: string;
  tags?: string[];
  tag_text?: string | null;
  customer_note?: string | null;
  is_featured: boolean;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at?: string;
}

const DEFAULT_WORKS: WorkItem[] = [
  {
    id: "work-1",
    title: "Designer Bridal Lehenga & Silk Blouse Care",
    category: "Bridal & Wedding Wear",
    description:
      "Intricate stone, sequin, and zari hand-embroidered wedding wear cleaned with gentle non-bleaching solvents; preserves delicate silk fabric and stone embellishments.",
    before_image: "/real/real-36.jpg",
    after_image: "/real/real-37.jpg",
    tags: ["Bridal Wear", "Zari Safe", "Stone Care"],
    tag_text: "100% Zari Safe · Delicate Hand-Embroidery",
    customer_note: "The heavy stone work and zari remained completely safe and spotless!",
    is_featured: true,
    is_active: true,
    display_order: 1,
    created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: "work-2",
    title: "Yellow Embroidered Designer Kurta Steam Clean",
    category: "Ethnic & Festive Wear",
    description:
      "Specialized color-safe spotting treatment removes sweat marks and dust from delicate Chikankari/embroidery, finished with crisp crease on our Italian steam press.",
    before_image: "/real/real-05.jpg",
    after_image: "/real/real-08.jpg",
    tags: ["Designer Kurta", "Steam Press", "Color Fast"],
    tag_text: "Steam Press Finish · Zero Shrinkage",
    customer_note: "Looks crisp like brand new for the function.",
    is_featured: true,
    is_active: true,
    display_order: 2,
    created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: "work-3",
    title: "Living Room Sofa & Armchair Deep Extraction",
    category: "Sofa & Upholstery",
    description:
      "On-site specialized foam injection and deep vacuum extraction lifting ingrained dirt, beverage stains, and odors from fabric sofas and armchairs.",
    before_image: "/real/real-12.jpg",
    after_image: "/real/real-14.jpg",
    tags: ["Sofa Cleaning", "Deep Extraction", "Anti-Bacterial"],
    tag_text: "Deep Vacuum Extraction · Sanitized",
    customer_note: "Saved us from replacing our sofa upholstery, looks completely refreshed!",
    is_featured: true,
    is_active: true,
    display_order: 3,
    created_at: new Date(Date.now() - 4 * 86400000).toISOString(),
  },
  {
    id: "work-4",
    title: "Pure Organza Saree Zari & Border Finishing",
    category: "Saree & Lehenga",
    description:
      "Delicate organza silk requiring zero-crush solvent cleaning; scalloped floral embroidery carefully conditioned and hung on protective hangers.",
    before_image: "/real/real-40.jpg",
    after_image: "/real/real-44.jpg",
    tags: ["Organza Saree", "Scallop Border", "Hanger Delivery"],
    tag_text: "Zero-Crush Solvent · Protective Packaging",
    customer_note: "Very delicate saree handled with great care in Bhilwara.",
    is_featured: true,
    is_active: true,
    display_order: 4,
    created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  {
    id: "work-5",
    title: "Formal Cotton Shirt & Trouser Crease Finishing",
    category: "Daily & Office Wear",
    description:
      "Precision steam press with sharp knife-crease for formal pants and collar shaping for 100% cotton shirts, factory-folded with protective garment tags.",
    before_image: "/real/real-24.jpg",
    after_image: "/real/real-26.jpg",
    tags: ["Steam Ironing", "Knife Crease", "Collar Care"],
    tag_text: "Sharp Knife Crease · Factory Folded",
    customer_note: "The collar stiffness and trouser crease are unmatched.",
    is_featured: true,
    is_active: true,
    display_order: 5,
    created_at: new Date(Date.now() - 6 * 86400000).toISOString(),
  },
  {
    id: "work-6",
    title: "Branded Polo T-Shirt Gentle Wash & Iron",
    category: "Daily & Office Wear",
    description:
      "Color-retention laundry wash for cotton polo shirts with soft fabric conditioning, rib collar steam shaping, and lint-free finish.",
    before_image: "/real/real-18.jpg",
    after_image: "/real/real-17.jpg",
    tags: ["Polo Care", "Color Protection", "Lint Free"],
    tag_text: "Color Retention · Collar Shaping",
    customer_note: "Zero color fading and the collar sits perfectly straight.",
    is_featured: false,
    is_active: true,
    display_order: 6,
    created_at: new Date(Date.now() - 7 * 86400000).toISOString(),
  },
];

function isMockMode(): boolean {
  return (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL.includes("YOUR_PROJECT") ||
    process.env.NODE_ENV === "test"
  );
}

function getDataFilePath(): string {
  return path.join(process.cwd(), "data", "works.json");
}

function readLocalWorks(): WorkItem[] {
  try {
    const filePath = getDataFilePath();
    if (!fs.existsSync(filePath)) {
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, JSON.stringify(DEFAULT_WORKS, null, 2), "utf8");
      return DEFAULT_WORKS;
    }
    const data = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : DEFAULT_WORKS;
  } catch (err) {
    console.error("[WorksStore:readLocalWorks]", err);
    return DEFAULT_WORKS;
  }
}

function writeLocalWorks(items: WorkItem[]): void {
  try {
    const filePath = getDataFilePath();
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(items, null, 2), "utf8");
  } catch (err) {
    console.error("[WorksStore:writeLocalWorks]", err);
  }
}

// In-memory cache for fast sub-millisecond public response
let cachedWorks: WorkItem[] | null = null;
let lastCacheTime = 0;
const CACHE_TTL_MS = 60 * 1000; // 60 seconds

export function invalidateWorksCache(): void {
  cachedWorks = null;
  lastCacheTime = 0;
}

/**
 * Fetch public active works (cached + timeout safe)
 */
export async function getPublicWorks(): Promise<WorkItem[]> {
  const now = Date.now();
  if (cachedWorks && now - lastCacheTime < CACHE_TTL_MS) {
    return cachedWorks;
  }

  if (isMockMode()) {
    const items = readLocalWorks();
    const result = items
      .filter((w) => w.is_active)
      .sort((a, b) => a.display_order - b.display_order);
    cachedWorks = result;
    lastCacheTime = now;
    return result;
  }

  try {
    const db = getServiceClient();

    // 2.5s race timeout so cold/sleeping database never blocks the client
    const queryPromise = db
      .from("works")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    const timeoutPromise = new Promise<{ data: null; error: Error }>((resolve) =>
      setTimeout(() => resolve({ data: null, error: new Error("Supabase query timeout") }), 2500)
    );

    const { data, error } = (await Promise.race([queryPromise, timeoutPromise])) as any;

    if (error || !data || data.length === 0) {
      const fallback = readLocalWorks().filter((w) => w.is_active);
      cachedWorks = fallback;
      lastCacheTime = now;
      return fallback;
    }

    const formatted = data.map((d: any) => ({ ...d, tags: d.tags || [] }));
    cachedWorks = formatted;
    lastCacheTime = now;
    return formatted;
  } catch (err) {
    console.error("[WorksStore:getPublicWorks]", err);
    const fallback = readLocalWorks().filter((w) => w.is_active);
    cachedWorks = fallback;
    lastCacheTime = now;
    return fallback;
  }
}

/**
 * Fetch all works for admin (including inactive)
 */
export async function getAllWorksForAdmin(): Promise<WorkItem[]> {
  if (isMockMode()) {
    const items = readLocalWorks();
    return items.sort((a, b) => a.display_order - b.display_order);
  }

  try {
    const db = getServiceClient();
    const { data, error } = await db
      .from("works")
      .select("*")
      .order("display_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return readLocalWorks();
    }
    return data.map((d) => ({ ...d, tags: d.tags || [] }));
  } catch (err) {
    console.error("[WorksStore:getAllWorksForAdmin]", err);
    return readLocalWorks();
  }
}

/**
 * Create a new work item
 */
export async function createWorkItem(item: Omit<WorkItem, "id" | "created_at">): Promise<WorkItem> {
  invalidateWorksCache();
  const newId = `work-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const now = new Date().toISOString();

  const newRecord: WorkItem = {
    ...item,
    id: newId,
    created_at: now,
    updated_at: now,
  };

  if (isMockMode()) {
    const current = readLocalWorks();
    current.unshift(newRecord);
    writeLocalWorks(current);
    return newRecord;
  }

  try {
    const db = getServiceClient();
    const { data, error } = await db
      .from("works")
      .insert({
        title: item.title,
        category: item.category,
        description: item.description,
        before_image: item.before_image || null,
        after_image: item.after_image,
        tags: item.tags || [],
        tag_text: item.tag_text || null,
        customer_note: item.customer_note || null,
        is_featured: !!item.is_featured,
        is_active: item.is_active !== false,
        display_order: item.display_order || 0,
      })
      .select("*")
      .single();

    if (error || !data) {
      console.warn("[WorksStore:createSupabaseFallback]", error);
      const current = readLocalWorks();
      current.unshift(newRecord);
      writeLocalWorks(current);
      return newRecord;
    }
    return { ...data, tags: data.tags || [] };
  } catch (err) {
    console.error("[WorksStore:createWorkItem]", err);
    const current = readLocalWorks();
    current.unshift(newRecord);
    writeLocalWorks(current);
    return newRecord;
  }
}

/**
 * Update an existing work item
 */
export async function updateWorkItem(
  id: string,
  updates: Partial<Omit<WorkItem, "id" | "created_at">>
): Promise<WorkItem | null> {
  invalidateWorksCache();
  const now = new Date().toISOString();

  if (isMockMode()) {
    const items = readLocalWorks();
    const index = items.findIndex((w) => w.id === id);
    if (index === -1) return null;

    items[index] = {
      ...items[index],
      ...updates,
      updated_at: now,
    };
    writeLocalWorks(items);
    return items[index];
  }

  try {
    const db = getServiceClient();
    const { data, error } = await db
      .from("works")
      .update({
        ...updates,
        updated_at: now,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) {
      console.warn("[WorksStore:updateSupabaseFallback]", error);
      const items = readLocalWorks();
      const index = items.findIndex((w) => w.id === id);
      if (index === -1) return null;
      items[index] = { ...items[index], ...updates, updated_at: now };
      writeLocalWorks(items);
      return items[index];
    }
    return { ...data, tags: data.tags || [] };
  } catch (err) {
    console.error("[WorksStore:updateWorkItem]", err);
    return null;
  }
}

/**
 * Delete a work item
 */
export async function deleteWorkItem(id: string): Promise<boolean> {
  invalidateWorksCache();
  if (isMockMode()) {
    const items = readLocalWorks();
    const filtered = items.filter((w) => w.id !== id);
    if (filtered.length === items.length) return false;
    writeLocalWorks(filtered);
    return true;
  }

  try {
    const db = getServiceClient();
    const { error } = await db.from("works").delete().eq("id", id);
    if (error) {
      console.warn("[WorksStore:deleteSupabaseFallback]", error);
      const items = readLocalWorks();
      const filtered = items.filter((w) => w.id !== id);
      writeLocalWorks(filtered);
      return true;
    }
    return true;
  } catch (err) {
    console.error("[WorksStore:deleteWorkItem]", err);
    return false;
  }
}
