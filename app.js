let selectedType = 'كابشن سوشيال ميديا';
const $ = (id)=>document.getElementById(id);
document.querySelectorAll('.option').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.option').forEach(b=>b.classList.remove('active'));btn.classList.add('active');selectedType=btn.dataset.type;}));
function demoGenerate({product, contentType, tone, dialect, audience, offer, length}){
  const hook = tone==='فكاهي'?'كفاية تدوّر كتير 😄':tone==='مثير'?'عرض لا يُفوّت':tone==='عاطفي'?'لأن التفاصيل الصغيرة بتفرق':tone==='ودود'?'لو بتدور على اختيار بسيط ومريح':'ارتقِ بتجربة عملائك مع';
  const regional = dialect==='مصري'?'بأسلوب مصري طبيعي قريب من الجمهور':dialect==='عربي فصيح'?'بعربية واضحة وسهلة':'بنبرة خليجية راقية ومناسبة للمتاجر';
  const extra = length==='طويل'?`\n\nلماذا يناسبك؟\n• يوضح القيمة بسرعة\n• يبني ثقة\n• يدفع العميل لاتخاذ خطوة واضحة`:length==='متوسط'?`\n\nالنبرة: ${tone} — ${regional}`:'';
  if(contentType.includes('إعلان')) return `العنوان: ${product} بجودة تستحق التجربة\n\n${hook} ${product}. مناسب لـ ${audience}.\n\nالعرض: ${offer}.\n\nCTA: اطلب الآن قبل انتهاء العرض.${extra}`;
  if(contentType.includes('إيميل')) return `العنوان: ${product} — اختيار عملي اليوم\n\nمرحبًا،\n\n${hook} ${product}. الرسالة مصممة لتوضيح الفائدة بسرعة لجمهور: ${audience}.\n\nالعرض الحالي: ${offer}.\n\nاضغط الآن وابدأ التجربة.${extra}`;
  if(contentType.includes('وصف')) return `${product}\n\nوصف المنتج:\n${hook} ${product}. صياغة واضحة تساعد العميل يفهم القيمة بسرعة، وتناسب جمهور: ${audience}.\n\nالعرض: ${offer}.${extra}`;
  return `${hook} ${product}.\n\nمحتوى جاهز للنشر يستهدف ${audience}. مكتوب ${regional} ويبرز العرض: ${offer}.\n\nاطلبه الآن وشوف الفرق بنفسك.\n\n#${product.split(' ').slice(0,3).join('_')} #تسويق_عربي #عروض${extra}`;
}
async function generate(){
  const payload={product:$('product').value.trim()||'منتجك',contentType:selectedType,tone:$('tone').value,dialect:$('dialect').value,length:$('length').value,audience:$('audience').value.trim()||'عملاء محتملين',offer:$('offer').value.trim()||'عرض خاص'};
  const btn=$('generateBtn'); btn.disabled=true; btn.textContent='⏳ جاري التوليد...';
  try{
    const res=await fetch('/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    const data=await res.json();
    $('result').textContent=data.result||demoGenerate(payload);
    $('modeBadge').textContent=data.mode==='gemini'?'Gemini':'Demo';
  }catch(e){$('result').textContent=demoGenerate(payload);$('modeBadge').textContent='Demo';}
  finally{btn.disabled=false;btn.textContent='✨ ولّد المحتوى';}
}
$('generateBtn').addEventListener('click',generate);
$('copyBtn').addEventListener('click',async()=>{await navigator.clipboard.writeText($('result').textContent);$('copyBtn').textContent='تم النسخ';setTimeout(()=>$('copyBtn').textContent='نسخ',1200)});
$('downloadBtn').addEventListener('click',()=>{const blob=new Blob([$('result').textContent],{type:'text/plain;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='qalamk-output.txt';a.click();URL.revokeObjectURL(a.href)});
