import { createClient } from "@supabase/supabase-js";
import * as fs from "fs";
import * as path from "path";

function loadEnvFile(envPath: string) {
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx !== -1) {
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim();
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

loadEnvFile(path.join(process.cwd(), ".env.local"));

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  console.log("Connecting to Supabase at:", supabaseUrl);

  const worksFile = path.join(process.cwd(), "data", "works.json");
  const worksData = JSON.parse(fs.readFileSync(worksFile, "utf8"));

  console.log(`Read ${worksData.length} real work items from data/works.json`);

  // Delete old existing rows in works table
  const { error: deleteError } = await supabase
    .from("works")
    .delete()
    .neq("title", "NON_EXISTENT_ROW_TO_MATCH_ALL");

  if (deleteError) {
    console.error("Error clearing works table:", deleteError);
  } else {
    console.log("Cleared old works rows from Supabase");
  }

  // Insert the real items
  const itemsToInsert = worksData.map((item: any, index: number) => ({
    title: item.title,
    category: item.category,
    description: item.description,
    before_image: item.before_image,
    after_image: item.after_image,
    tags: item.tags || [],
    tag_text: item.tag_text || null,
    customer_note: item.customer_note || null,
    is_featured: Boolean(item.is_featured),
    is_active: item.is_active !== false,
    display_order: item.display_order || index + 1,
  }));

  const { data: inserted, error: insertError } = await supabase
    .from("works")
    .insert(itemsToInsert)
    .select();

  if (insertError) {
    console.error("Error inserting real works:", insertError);
    process.exit(1);
  }

  console.log(`Successfully synced ${inserted.length} real work items to Supabase!`);
  inserted.forEach((row: any) => {
    console.log(`- [${row.category}] ${row.title}: Before=${row.before_image}, After=${row.after_image}`);
  });
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
