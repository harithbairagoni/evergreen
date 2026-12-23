import { createSupabaseStore } from "../../server/supabase.mjs";
import { InputError } from "../../server/validation.mjs";

export default async function handler(req, res) {
  const store = createSupabaseStore(process.env);
  if (!store) {
    return res.status(503).json({
      error: "Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel.",
    });
  }
  try {
    if (req.method === "POST") {
      const result = await store.createTree(req.body || {});
      return res.status(201).json(result);
    }
    return res.status(405).json({ error: "Method not allowed." });
  } catch (error) {
    if (error instanceof InputError)
      return res.status(error.status).json({ error: error.message });
    console.error(error);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}
