function demoGenerate({ product, contentType, tone, dialect, audience, offer, length }) {
  const hook = tone === 'فكاهي' ? 'كفاية تدوّر كتير 😄' : tone === 'مثير' ? 'عرض لا يُفوّت' : tone === 'عاطفي' ? 'لأن التفاصيل الصغيرة بتفرق' : tone === 'ودود' ? 'لو بتدور على اختيار بسيط ومريح' : 'ارتقِ بتجربة عملائك مع';
  const regional = dialect === 'مصري' ? 'بأسلوب مصري طبيعي قريب من الجمهور' : dialect === 'عربي فصيح' ? 'بعربية واضحة وسهلة' : 'بنبرة خليجية راقية ومناسبة للمتاجر';
  const extra = length === 'طويل' ? '\n\nلماذا يناسبك؟\n• يوضح القيمة بسرعة\n• يبني ثقة\n• يدفع العميل لاتخاذ خطوة واضحة' : length === 'متوسط' ? `\n\nالنبرة: ${tone} — ${regional}` : '';
  if ((contentType || '').includes('إعلان')) return `العنوان: ${product} بجودة تستحق التجربة\n\n${hook} ${product}. مناسب لـ ${audience}.\n\nالعرض: ${offer}.\n\nCTA: اطلب الآن قبل انتهاء العرض.${extra}`;
  if ((contentType || '').includes('إيميل')) return `العنوان: ${product} — اختيار عملي اليوم\n\nمرحبًا،\n\n${hook} ${product}. الرسالة مصممة لتوضيح الفائدة بسرعة لجمهور: ${audience}.\n\nالعرض الحالي: ${offer}.\n\nاضغط الآن وابدأ التجربة.${extra}`;
  if ((contentType || '').includes('وصف')) return `${product}\n\nوصف المنتج:\n${hook} ${product}. صياغة واضحة تساعد العميل يفهم القيمة بسرعة، وتناسب جمهور: ${audience}.\n\nالعرض: ${offer}.${extra}`;
  return `${hook} ${product}.\n\nمحتوى جاهز للنشر يستهدف ${audience}. مكتوب ${regional} ويبرز العرض: ${offer}.\n\nاطلبه الآن وشوف الفرق بنفسك.\n\n#تسويق_عربي #عروض${extra}`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const body = req.body || {};
  const demoMode = String(process.env.DEMO_MODE || 'true').toLowerCase() === 'true';
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || 'gemini-1.5-flash';

  if (demoMode || !apiKey) {
    return res.status(200).json({ mode: 'demo', result: demoGenerate(body) });
  }

  try {
    const prompt = `أنت كاتب محتوى تسويقي عربي محترف. اكتب ${body.contentType} عن: ${body.product}.\nالنبرة: ${body.tone}. اللهجة: ${body.dialect}. الطول: ${body.length}. الجمهور: ${body.audience}. العرض: ${body.offer}.\nالشروط: Hook قوي، عربي طبيعي غير مترجم، CTA واضح، جاهز للنشر مباشرة.`;
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.85, maxOutputTokens: 850 } })
    });
    const data = await r.json();
    const result = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!r.ok || !result) return res.status(200).json({ mode: 'demo', result: demoGenerate(body), warning: data?.error?.message || 'Gemini failed, demo returned.' });
    return res.status(200).json({ mode: 'gemini', result });
  } catch (e) {
    return res.status(200).json({ mode: 'demo', result: demoGenerate(body), warning: 'Gemini failed, demo returned.' });
  }
}
