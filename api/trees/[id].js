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
    const id = String(req.query?.id || "");
    const ownerKey = String(req.headers["x-owner-key"] || "");
    if (req.method === "GET") {
      const tree = await store.readTree(id, ownerKey);
      return tree
        ? res.status(200).json(tree)
        : res.status(404).json({ error: "This tree could not be found." });
    }
    if (req.method === "PATCH") {
      const tree = await store.updateTree(id, ownerKey, req.body || {});
      return res.status(200).json(tree);
    }
    return res.status(405).json({ error: "Method not allowed." });
  } catch (error) {
    if (error instanceof InputError)
      return res.status(error.status).json({ error: error.message });
    console.error(error);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}
