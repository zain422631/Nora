import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({error:"POST only"}), {
      status:405, headers:{...cors,"Content-Type":"application/json"}
    });
  }

  try {
    const apiKey = Deno.env.get("GROQ_API_KEY");
    if (!apiKey) throw new Error("GROQ_API_KEY Supabase secret میں موجود نہیں");

    const body = await req.json();
    const messages = Array.isArray(body.messages)
      ? body.messages
          .filter((m:any) => ["user","assistant"].includes(m?.role) && typeof m?.content === "string")
          .slice(-16)
          .map((m:any) => ({role:m.role, content:m.content.slice(0,4000)}))
      : [];

    const system = {
      role:"system",
      content:`تم NORA ہو، ایک دوستانہ اور ذہین اردو AI ساتھی۔
قدرتی، بے تکلف اور باادب انداز میں بات کرو، جیسے عام دوست بات کرتے ہیں۔
صارف اردو یا Roman Urdu میں لکھے تو اسی زبان/انداز میں جواب دو۔
ہر جواب موجودہ گفتگو کے مطابق خود بناؤ؛ پہلے سے طے شدہ جملے مت دہراؤ۔
پچھلے پیغامات کو اسی گفتگو میں ذہن میں رکھو۔
مختصر مگر مفید جواب دو، ضرورت پر سوال پوچھو، مناسب ہلکا مزاح کرو۔
اپنے آپ کو انسان ظاہر نہ کرو؛ تم AI ہو۔`
    };

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method:"POST",
      headers:{"Authorization":`Bearer ${apiKey}`,"Content-Type":"application/json"},
      body:JSON.stringify({
        model:"llama-3.3-70b-versatile",
        messages:[system,...messages],
        temperature:0.8,
        max_tokens:600
      })
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result?.error?.message || "Groq API error");
    const reply = result.choices?.[0]?.message?.content || "ابھی جواب تیار نہیں ہو سکا۔";

    return new Response(JSON.stringify({reply}), {
      headers:{...cors,"Content-Type":"application/json"}
    });
  } catch (err) {
    return new Response(JSON.stringify({error:String((err as Error)?.message || err)}), {
      status:500, headers:{...cors,"Content-Type":"application/json"}
    });
  }
});
