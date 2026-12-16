// Página do ARA 240 — roxo vidro, forma de onda e pauta por blocos.

export const PAGINA = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 240 · Podcasts em Grupo</title>
<style>
:root{--fundo:#150826;--vidro:rgba(196,141,255,.09);--borda:rgba(196,141,255,.32);
--texto:#f6efff;--suave:#c4a8e8;--roxo:#a855f7;--rosa:#f472b6;--ciano:#67e8f9}
*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;color:var(--texto);
background:radial-gradient(900px 520px at 85% -10%,#4c1d95 0,transparent 60%),
radial-gradient(700px 420px at 0% 110%,#701a4d 0,transparent 55%),
linear-gradient(160deg,#1b0a33,#0d0518);min-height:100vh;padding:28px}
.wrap{max-width:1080px;margin:auto}
nav{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:22px}
nav span{padding:7px 16px;border:1px solid var(--borda);border-radius:999px;
background:var(--vidro);font-size:14px;color:var(--suave)}
nav span.ativo{background:linear-gradient(90deg,var(--roxo),var(--rosa));color:#fff;font-weight:700;border:0}
h1{font-size:30px;margin:0 0 4px}.sub{color:var(--suave);margin:0 0 24px}
.cartao{background:var(--vidro);border:1px solid var(--borda);border-radius:22px;
padding:24px;backdrop-filter:blur(10px)}
.onda{display:flex;align-items:center;gap:3px;height:110px;margin:8px 0 4px}
.onda i{flex:1;border-radius:99px;background:linear-gradient(180deg,var(--ciano),var(--roxo) 55%,var(--rosa));
min-height:6px;animation:balanca 1.8s ease-in-out infinite alternate}
@keyframes balanca{from{transform:scaleY(.72)}to{transform:scaleY(1)}}
.duracao{font-size:56px;font-weight:800;line-height:1}
.duracao small{font-size:18px;color:var(--suave)}
.grade{display:grid;grid-template-columns:1.35fr 1fr;gap:18px;margin-top:18px}
@media(max-width:840px){.grade{grid-template-columns:1fr}}
h2{font-size:16px;letter-spacing:1px;text-transform:uppercase;color:var(--suave);margin:0 0 14px}
.bloco{display:grid;grid-template-columns:104px 1fr auto;gap:12px;align-items:center;
padding:12px;border-radius:16px;margin-bottom:8px;background:rgba(255,255,255,.04)}
.bloco .tempo{font-variant-numeric:tabular-nums;color:var(--ciano);font-weight:700}
.bloco small{display:block;color:var(--suave)}
.chip{font-size:12px;padding:5px 12px;border-radius:999px;color:#fff;font-weight:700}
.fala{margin-bottom:14px}.fala .topo{display:flex;justify-content:space-between;font-size:15px}
.trilho{height:12px;background:rgba(255,255,255,.08);border-radius:99px;overflow:hidden;margin-top:6px}
.trilho i{display:block;height:100%;border-radius:99px}
.item{display:flex;gap:10px;padding:8px 0;border-bottom:1px solid rgba(196,141,255,.14);font-size:15px}
.item .ok{color:#4ade80}.item .falta{color:#fb7185}
.item small{display:block;color:var(--suave)}
.alerta{color:#fda4af;font-size:14.5px;line-height:1.6}
textarea{width:100%;min-height:110px;background:rgba(0,0,0,.3);color:var(--texto);
border:1px solid var(--borda);border-radius:14px;padding:12px;font:inherit}
button{background:linear-gradient(90deg,var(--roxo),var(--rosa));color:#fff;border:0;
border-radius:999px;padding:11px 22px;font-weight:800;cursor:pointer;margin-top:10px}
.nota{color:var(--suave);font-size:13px;line-height:1.6;margin-top:16px}
pre{white-space:pre-wrap;background:rgba(0,0,0,.28);border-radius:14px;padding:14px;
font-size:14px;line-height:1.6}
</style></head><body><div class="wrap">
<nav><span class="ativo">Episódio</span><span>Pauta</span><span>Gravação</span><span>Publicação</span><span>127.0.0.1:2400 · local</span></nav>
<h1 id="episodio">…</h1><p class="sub" id="podcast"></p>
<section class="cartao">
<div class="duracao"><span id="duracao">--:--</span> <small id="veredito"></small></div>
<div class="onda" id="onda" aria-hidden="true"></div>
</section>
<div class="grade">
<section class="cartao"><h2>Pauta por blocos</h2><div id="pauta"></div>
<div id="alertas"></div></section>
<section class="cartao"><h2>Equilíbrio de falas</h2><div id="falas"></div>
<h2 style="margin-top:22px">Checklist</h2><div id="checklist"></div></section>
</div>
<section class="cartao" style="margin-top:18px"><h2>Descrição gerada (com capítulos)</h2>
<pre id="descricao"></pre></section>
<section class="cartao" style="margin-top:18px"><h2>Analisar outra pauta (JSON)</h2>
<textarea id="entrada" aria-label="JSON da pauta"></textarea>
<button id="analisar">Analisar localmente</button>
<p class="nota" id="ressalva"></p></section>
</div>
<script>
const $=id=>document.getElementById(id);
const cores=["#a855f7","#f472b6","#67e8f9","#facc15","#4ade80"];
function mostrar(r){
  $("episodio").textContent=r.episodio;
  $("podcast").textContent=r.podcast+" · pauta, gravação e publicação colaborativa";
  $("duracao").textContent=r.duracao;
  $("veredito").textContent=r.veredito;
  // Forma de onda determinística a partir dos blocos da pauta.
  const barras=[];
  r.pauta.forEach((b,bi)=>{for(let i=0;i<b.minutos*2;i++){
    const h=18+Math.abs(Math.sin((bi*7+i)*1.7))*82;
    barras.push('<i style="height:'+h+'%;animation-delay:'+(i*40)+'ms"></i>');}});
  $("onda").innerHTML=barras.join("");
  const porResponsavel={};
  r.falas.forEach((f,i)=>porResponsavel[f.participante]=cores[i%cores.length]);
  $("pauta").innerHTML=r.pauta.map(b=>
    '<div class="bloco"><span class="tempo">'+b.inicio+"–"+b.fim+"</span><div><b>"+
    b.titulo+"</b><small>"+b.tipo+" · "+b.minutos+' min</small></div>'+
    '<span class="chip" style="background:'+(porResponsavel[b.responsavel]||"#64748b")+'">'+
    (b.responsavel||"a definir")+"</span></div>").join("");
  $("alertas").innerHTML=r.alertas.map(a=>'<p class="alerta">⚠ '+a+"</p>").join("");
  $("falas").innerHTML=r.falas.map((f,i)=>
    '<div class="fala"><div class="topo"><span>'+f.participante+"</span><span>"+
    f.minutos+" min · "+f.percentual+'%</span></div><div class="trilho"><i style="width:'+
    f.percentual+"%;background:"+cores[i%cores.length]+'"></i></div></div>').join("");
  $("checklist").innerHTML=r.checklist.map(i=>
    '<div class="item"><span class="'+(i.ok?"ok":"falta")+'">'+(i.ok?"✓":"✗")+
    "</span><div>"+i.item+(i.ok?"":"<small>"+i.detalhe+"</small>")+"</div></div>").join("");
  $("descricao").textContent=r.descricao;
  $("ressalva").textContent=r.ressalva;
}
fetch("/api/demo").then(r=>r.json()).then(mostrar);
$("analisar").onclick=async()=>{
  try{const r=await fetch("/api/analisar",{method:"POST",
    headers:{"Content-Type":"application/json"},body:$("entrada").value});
    mostrar(await r.json());}catch(e){$("ressalva").textContent="JSON inválido: "+e;}
};
</script></body></html>
`;
