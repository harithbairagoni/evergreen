import { createSupabaseStore } from "../../../server/supabase.mjs";
import { InputError } from "../../../server/validation.mjs";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "10mb",
    },
  },
};

export default async function handler(req, res) {
  const store = createSupabaseStore(process.env);
  if (!store) {
    return res.status(503).json({
      error: "Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel.",
    });
  }
  try {
    if (req.method === "POST") {
      const id = String(req.query?.id || "");
      const gift = await store.addGift(id, req.body || {});
      return res.status(201).json(gift);
    }
    return res.status(405).json({ error: "Method not allowed." });
  } catch (error) {
    if (error instanceof InputError)
      return res.status(error.status).json({ error: error.message });
    console.error(error);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}
