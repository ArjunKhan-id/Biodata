const ALLOWED_ACTIONS = new Set([
  "verifyPassword",
  "getPrivateData",
  "getPrivateCv",
  "getPrivateDocumentation",
  "getPrivateDocumentationFile"
]);
const MAX_BODY_SIZE = 12 * 1024 * 1024;

function cors(origin, allowed) {
  return {
    "Access-Control-Allow-Origin": allowed ? origin : "null",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}
function json(data, status, origin, allowed) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...cors(origin, allowed),
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowedOrigins = (env.ALLOWED_ORIGINS || "")
      .split(",").map(x => x.trim()).filter(Boolean);
    const allowed = allowedOrigins.includes(origin);

    if (request.method === "OPTIONS") {
      return allowed
        ? new Response(null, { status: 204, headers: cors(origin, true) })
        : new Response(null, { status: 403 });
    }
    if (!allowed) return json({ok:false,error:"Origin tidak diizinkan."},403,origin,false);
    if (request.method !== "POST") return json({ok:false,error:"Method tidak diizinkan."},405,origin,true);
    if (!env.GAS_URL || !env.GAS_API_KEY) return json({ok:false,error:"Konfigurasi server belum lengkap."},500,origin,true);

    const length = Number(request.headers.get("Content-Length") || 0);
    if (length > MAX_BODY_SIZE) return json({ok:false,error:"Request terlalu besar."},413,origin,true);

    let body;
    try { body = await request.json(); }
    catch { return json({ok:false,error:"JSON tidak valid."},400,origin,true); }

    if (!body || typeof body.action !== "string" ||
        !ALLOWED_ACTIONS.has(body.action) ||
        !body.payload || typeof body.payload !== "object" ||
        Array.isArray(body.payload)) {
      return json({ok:false,error:"Request tidak valid."},400,origin,true);
    }

    try {
      const upstream = await fetch(env.GAS_URL, {
        method:"POST",
        redirect:"follow",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          apiKey:env.GAS_API_KEY,
          action:body.action,
          payload:body.payload
        })
      });
      const raw = await upstream.text();
      let result;
      try { result = JSON.parse(raw); }
      catch { return json({ok:false,error:"Respons backend tidak valid."},502,origin,true); }
      if (!upstream.ok) return json({ok:false,error:"Backend gagal memproses permintaan."},502,origin,true);
      return json(result,200,origin,true);
    } catch {
      return json({ok:false,error:"Tidak dapat menghubungi backend."},502,origin,true);
    }
  }
};