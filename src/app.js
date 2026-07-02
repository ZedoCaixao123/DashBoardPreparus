import { useState, useEffect } from "react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, Cell,
} from "recharts";

// ── DADOS REAIS ATUALIZADOS ──────────────────────────────────────────────
const MESES = ["Fev","Mar","Abr","Mai","Jun"];
const FLUIDOS = [
  {sku:"F-032",nome:"Index 32",full:"Index 32 Fluido Arterial",     tipo:"Arterial",  cor:"#C0392B",dados:[930,1730,1690,1610,2025],jul:2130},
  {sku:"F-030",nome:"Index 30",full:"Index 30 Fluido Cavitário",    tipo:"Cavitário", cor:"#1A6EB5",dados:[980,1560,1930,1980,2565],jul:2590},
  {sku:"F-026",nome:"Index 26",full:"Index 26 Fluido Arterial",     tipo:"Arterial",  cor:"#E67E22",dados:[40,1280,1010,380,870],   jul:904},
  {sku:"F-040P",nome:"Index 40+",full:"Index 40 Plus Cavitário",    tipo:"Cavitário", cor:"#2980B9",dados:[160,795,340,410,360],    jul:444},
  {sku:"F-021",nome:"Index 21",full:"Index 21 Fluido Arterial",     tipo:"Arterial",  cor:"#E74C3C",dados:[60,60,270,400,395],      jul:426},
  {sku:"F-020",nome:"Index 20",full:"Index 20 Fluido Cavitário",    tipo:"Cavitário", cor:"#3498DB",dados:[80,100,560,260,370],     jul:476},
  {sku:"F-034",nome:"Index 34",full:"Index 34 Fluido Arterial",     tipo:"Arterial",  cor:"#D35400",dados:[180,505,405,220,475],    jul:440},
  {sku:"F-037",nome:"Index 37",full:"Index 37 Fluido Cavitário",    tipo:"Cavitário", cor:"#5DADE2",dados:[40,520,60,160,340],      jul:224},
  {sku:"F-014",nome:"Index 14",full:"Index 14 Fluido Arterial",     tipo:"Arterial",  cor:"#EC7063",dados:[70,155,245,180,225],     jul:260},
  {sku:"F-010SA",nome:"SA Solv.",full:"Index 10 SA Solvente",       tipo:"Especial",  cor:"#A569BD",dados:[20,125,245,20,133],      jul:159},
  {sku:"F-015",nome:"Index 15",full:"Index 15 Fluido Universal",    tipo:"Universal", cor:"#B8960C",dados:[0,20,40,0,260],          jul:120},
  {sku:"F-014P",nome:"Ind 14+",full:"Index 14 Plus Fluido Arterial",tipo:"Arterial",  cor:"#F1948A",dados:[50,140,0,20,210],        jul:92},
  {sku:"F-00CA",nome:"CA Cor.",full:"Index 00 CA Corante Arterial", tipo:"Especial",  cor:"#8E44AD",dados:[0,20,0,0,62],           jul:25},
  {sku:"F-038",nome:"Index 38",full:"Index 38 Silicone Arterial",   tipo:"Arterial",  cor:"#4A4A4A",dados:[0,0,0,0,0],             jul:0},
];

const TOTAIS_MES = MESES.map((m,i)=>({mes:m,total:FLUIDOS.reduce((s,f)=>s+f.dados[i],0)}));
const TOTAL_HIST = FLUIDOS.reduce((s,f)=>s+f.dados.reduce((a,b)=>a+b,0),0);
const TOTAL_JUL  = FLUIDOS.reduce((s,f)=>s+f.jul,0);

// ── CORES ────────────────────────────────────────────────────────────────
const C = {
  marrom:"#3D1C0A",escuro:"#1A0A03",medio:"#2A1206",
  card:"#321608",card2:"#3D1C0A",
  dourado:"#B8960C",claro:"#F0D060",
  texto:"#F5EDD5",sub:"#B89870",muted:"#6B5040",
  success:"#27AE60",warn:"#E67E22",danger:"#E74C3C",
};
const mono = {fontFamily:"'JetBrains Mono',monospace"};

// ── HELPERS ───────────────────────────────────────────────────────────────
const fmt = n => Number(n).toLocaleString("pt-BR");
const media = arr => arr.reduce((s,v)=>s+v,0)/arr.length;
const pico  = arr => Math.max(...arr);
function tend(arr){
  const rec=(arr[3]+arr[4])/2, ant=(arr[0]+arr[1])/2;
  if(ant===0&&rec===0) return {dir:"➡",pct:0,cor:C.warn};
  if(ant===0) return {dir:"⬆",pct:100,cor:C.success};
  const p=((rec-ant)/ant)*100;
  return p>15?{dir:"⬆",pct:p,cor:C.success}:p<-15?{dir:"⬇",pct:Math.abs(p),cor:C.danger}:{dir:"➡",pct:Math.abs(p),cor:C.warn};
}

// ── COMPONENTES BASE ─────────────────────────────────────────────────────
const CT = ({active,payload,label}) => {
  if(!active||!payload?.length) return null;
  return(
    <div style={{background:C.card2,border:`1px solid ${C.dourado}`,borderRadius:10,padding:"10px 14px"}}>
      <p style={{color:C.claro,fontWeight:700,marginBottom:6,fontSize:13}}>{label}</p>
      {payload.map((p,i)=>(
        <p key={i} style={{color:p.color,fontSize:12,margin:"2px 0"}}>
          {p.name}: <strong>{fmt(p.value)} L</strong>
        </p>
      ))}
    </div>
  );
};

function AnimNum({value}){
  const [d,setD]=useState(0);
  useEffect(()=>{
    let s=0,e=Number(value),step=e/60;
    const t=setInterval(()=>{ s+=step; if(s>=e){setD(e);clearInterval(t);}else setD(Math.floor(s)); },16);
    return()=>clearInterval(t);
  },[value]);
  return <span>{fmt(d)}</span>;
}

function StatCard({label,value,sub,accent=C.claro,animate=false}){
  return(
    <div style={{background:C.card,border:`1px solid rgba(184,150,12,0.15)`,borderRadius:14,
      padding:"20px 22px",flex:1,minWidth:140,borderTop:`2px solid ${accent}`,
      transition:"transform .2s,box-shadow .2s",cursor:"default"}}
      onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow="0 10px 28px rgba(0,0,0,.45)";}}
      onMouseLeave={e=>{e.currentTarget.style.transform="";e.currentTarget.style.boxShadow="";}}>
      <p style={{color:C.muted,fontSize:10,fontWeight:600,letterSpacing:1.5,textTransform:"uppercase",margin:"0 0 8px"}}>{label}</p>
      <p style={{color:accent,fontSize:26,fontWeight:800,margin:"0 0 4px",...mono}}>
        {animate?<AnimNum value={value}/>:value}
      </p>
      {sub&&<p style={{color:C.muted,fontSize:11,margin:0}}>{sub}</p>}
    </div>
  );
}

function ST({children}){
  return(
    <div style={{display:"flex",alignItems:"center",gap:12,margin:"32px 0 16px"}}>
      <div style={{width:3,height:20,background:`linear-gradient(180deg,${C.claro},${C.dourado})`,borderRadius:2,flexShrink:0}}/>
      <h2 style={{color:C.claro,fontSize:12,fontWeight:700,margin:0,letterSpacing:2,textTransform:"uppercase"}}>{children}</h2>
      <div style={{flex:1,height:1,background:`linear-gradient(90deg,${C.card2},transparent)`}}/>
    </div>
  );
}

function Badge({tipo}){
  const m={Arterial:["#C0392B","#E74C3C"],Cavitário:["#1A6EB5","#5DADE2"],Universal:["#7A6010","#F0D060"],Especial:["#5B2C8A","#BB8FCE"]};
  const [bg,fg]=m[tipo]||m.Especial;
  return <span style={{display:"inline-block",padding:"2px 10px",borderRadius:20,fontSize:10,fontWeight:700,background:bg+"22",color:fg}}>{tipo}</span>;
}

function Prio({i}){
  const c=i<2?{l:"🔴 CRÍTICO",bg:"rgba(231,76,60,.15)",fg:"#E74C3C"}
           :i<5?{l:"🟠 ALTA",bg:"rgba(230,126,34,.15)",fg:"#E67E22"}
           :i<9?{l:"🟡 MÉDIA",bg:"rgba(243,156,18,.15)",fg:"#F39C12"}
               :{l:"🟢 BAIXA",bg:"rgba(39,174,96,.15)",fg:"#27AE60"};
  return <span style={{display:"inline-flex",alignItems:"center",gap:4,fontSize:11,fontWeight:700,padding:"3px 10px",borderRadius:20,background:c.bg,color:c.fg}}>{c.l}</span>;
}

function Alert({icon,cor,children}){
  return(
    <div style={{background:C.card,borderRadius:10,padding:"14px 18px",display:"flex",gap:14,
      alignItems:"flex-start",borderLeft:`4px solid ${cor}`,marginBottom:10,
      transition:"transform .15s",cursor:"default"}}
      onMouseEnter={e=>e.currentTarget.style.transform="translateX(4px)"}
      onMouseLeave={e=>e.currentTarget.style.transform=""}>
      <span style={{fontSize:20,flexShrink:0,lineHeight:1.4}}>{icon}</span>
      <span style={{fontSize:13,color:C.texto,lineHeight:1.6}}>{children}</span>
    </div>
  );
}

function ChartCard({children,h=300}){
  return(
    <div style={{background:C.card,border:`1px solid rgba(184,150,12,.12)`,borderRadius:14,padding:"24px 16px 16px",marginBottom:8}}>
      <ResponsiveContainer width="100%" height={h}>{children}</ResponsiveContainer>
    </div>
  );
}

function TTable({headers,children}){
  return(
    <div style={{background:C.card,border:`1px solid rgba(184,150,12,.12)`,borderRadius:14,overflow:"hidden",marginBottom:8}}>
      <div style={{overflowX:"auto"}}>
        <table style={{width:"100%",borderCollapse:"collapse",minWidth:600}}>
          <thead><tr style={{background:C.marrom}}>
            {headers.map((h,i)=><th key={i} style={{padding:"12px 14px",textAlign:"left",fontSize:10,fontWeight:700,color:C.claro,letterSpacing:1.5,textTransform:"uppercase",whiteSpace:"nowrap"}}>{h}</th>)}
          </tr></thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </div>
  );
}

const tdS = {padding:"10px 14px",fontSize:13,verticalAlign:"middle"};

// ── APP ───────────────────────────────────────────────────────────────────
export default function App(){
  const [tab,setTab]=useState("visao");
  const [filtro,setFiltro]=useState("Todos");

  const ranked=[...FLUIDOS].map(f=>({...f,total5:f.dados.reduce((s,v)=>s+v,0)})).sort((a,b)=>b.total5-a.total5).filter(f=>f.total5>0);
  const julRanked=[...FLUIDOS].filter(f=>f.jul>0).sort((a,b)=>b.jul-a.jul);
  const top5=[...FLUIDOS].sort((a,b)=>b.dados[4]-a.dados[4]).slice(0,5);
  const totalJun=TOTAIS_MES[4].total;

  const fluFil=filtro==="Todos"?FLUIDOS:FLUIDOS.filter(f=>f.tipo===filtro);
  const dadosLinha=MESES.map((m,i)=>{
    const o={mes:m};
    fluFil.filter(f=>f.dados.some(v=>v>0)).forEach(f=>{o[f.nome]=f.dados[i];});
    return o;
  });

  const TABS=[
    {id:"visao",label:"📊 Visão Geral"},
    {id:"historico",label:"📈 Histórico"},
    {id:"ranking",label:"🏆 Ranking"},
    {id:"julho",label:"🏭 Produção Julho"},
  ];

  const tabSt=id=>({background:"none",border:"none",borderBottom:`3px solid ${tab===id?C.dourado:"transparent"}`,
    color:tab===id?C.claro:C.muted,fontFamily:"'Inter',sans-serif",fontSize:13,fontWeight:700,
    padding:"16px 22px 13px",cursor:"pointer",transition:"all .2s",whiteSpace:"nowrap",letterSpacing:.3});
  const filSt=f=>({background:filtro===f?C.dourado:C.card,border:`1px solid ${filtro===f?C.dourado:C.marrom}`,
    color:filtro===f?C.marrom:C.muted,fontFamily:"'Inter',sans-serif",fontSize:12,fontWeight:600,
    padding:"7px 16px",borderRadius:20,cursor:"pointer",transition:"all .2s"});

  return(
    <div style={{background:C.escuro,minHeight:"100vh",fontFamily:"'Inter',sans-serif",color:C.texto}}>

      {/* HEADER */}
      <div style={{background:`linear-gradient(135deg,${C.marrom} 0%,#5C2E10 50%,${C.marrom} 100%)`,
        borderBottom:`2px solid ${C.dourado}`,padding:"0 32px",position:"sticky",top:0,zIndex:100,
        display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div style={{padding:"16px 0"}}>
          <div style={{fontFamily:"'Cinzel',serif",fontSize:24,fontWeight:900,color:C.claro,letterSpacing:4,lineHeight:1}}>PREPARUS</div>
          <div style={{fontSize:10,color:C.sub,letterSpacing:3,textTransform:"uppercase",marginTop:3}}>Dashboard PCP · Fluidos 2026</div>
        </div>
        <div style={{textAlign:"right",padding:"16px 0"}}>
          <div style={{fontSize:12,color:C.dourado,fontWeight:700,letterSpacing:1}}>@aprendiz.funebre</div>
          <div style={{fontSize:11,color:C.muted,...mono}}>Fev – Jun 2026</div>
        </div>
      </div>
      <div style={{height:3,background:`linear-gradient(90deg,transparent,${C.dourado},${C.claro},${C.dourado},transparent)`}}/>

      {/* TABS */}
      <div style={{background:C.medio,borderBottom:`1px solid ${C.card}`,padding:"0 32px",display:"flex",gap:0,overflowX:"auto"}}>
        {TABS.map(t=><button key={t.id} style={tabSt(t.id)} onClick={()=>setTab(t.id)}>{t.label}</button>)}
      </div>

      <div style={{maxWidth:1200,margin:"0 auto",padding:"0 32px 60px"}}>

        {/* ══ VISÃO GERAL ══ */}
        {tab==="visao"&&(
          <div style={{animation:"fadeIn .3s ease"}}>
            <ST>Resumo Fev – Jun 2026</ST>
            <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
              <StatCard label="Volume Total" value={30345} sub="litros · 5 meses" accent={C.claro} animate/>
              <StatCard label="Melhor Mês" value="Jun '26" sub="8.290 litros" accent={C.success}/>
              <StatCard label="Produto #1" value="Index 30" sub="Cavitário · 9.015 L total" accent="#1A6EB5"/>
              <StatCard label="Produto #2" value="Index 32" sub="Arterial · 7.985 L total" accent="#C0392B"/>
              <StatCard label="Prev. Julho" value={TOTAL_JUL} sub="litros · +20% segurança" accent={C.dourado} animate/>
              <StatCard label="Crescimento" value="+218%" sub="Fev → Jun" accent={C.warn}/>
            </div>

            <ST>Evolução do Volume Mensal</ST>
            <ChartCard h={280}>
              <BarChart data={TOTAIS_MES} barSize={52}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.card2}/>
                <XAxis dataKey="mes" tick={{fill:C.sub,fontSize:12}}/>
                <YAxis tick={{fill:C.sub,fontSize:11}} tickFormatter={v=>`${v.toLocaleString()} L`}/>
                <Tooltip content={<CT/>}/>
                <Bar dataKey="total" name="Total" radius={[8,8,0,0]}>
                  {TOTAIS_MES.map((_,i)=><Cell key={i} fill={i===4?C.dourado:i===3?"#7A6010":C.marrom}/>)}
                </Bar>
              </BarChart>
            </ChartCard>

            <ST>Top 5 Fluidos — Junho 2026</ST>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(190px,1fr))",gap:12}}>
              {top5.map((f,i)=>{
                const t=tend(f.dados);
                const pct=(f.dados[4]/totalJun*100).toFixed(1);
                return(
                  <div key={f.sku} style={{background:C.card,border:`1px solid rgba(184,150,12,.1)`,borderRadius:14,
                    padding:"18px",borderTop:`3px solid ${f.cor}`,transition:"transform .2s,box-shadow .2s",cursor:"default"}}
                    onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-4px)";e.currentTarget.style.boxShadow="0 12px 32px rgba(0,0,0,.5)";}}
                    onMouseLeave={e=>{e.currentTarget.style.transform="";e.currentTarget.style.boxShadow="";}}>
                    <p style={{color:C.muted,fontSize:11,margin:"0 0 4px"}}>#{i+1} · {f.tipo}</p>
                    <p style={{color:C.texto,fontSize:13,fontWeight:700,margin:"0 0 10px"}}>{f.full}</p>
                    <p style={{color:f.cor,fontSize:26,fontWeight:800,margin:"0 0 6px",...mono}}>{fmt(f.dados[4])} L</p>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                      <span style={{color:C.muted,fontSize:11}}>{pct}% do mês</span>
                      <span style={{color:t.cor,fontSize:13,fontWeight:700}}>{t.dir} {t.pct.toFixed(0)}%</span>
                    </div>
                    <div style={{background:C.escuro,borderRadius:4,height:5,overflow:"hidden"}}>
                      <div style={{width:`${Math.min(Number(pct)*2.5,100)}%`,height:"100%",background:f.cor,borderRadius:4}}/>
                    </div>
                  </div>
                );
              })}
            </div>

            <ST>Alertas Operacionais</ST>
            <Alert icon="🚀" cor={C.success}><strong>Index 30 e Index 32</strong> são os fluidos CORE — juntos representam 56% de todo o volume histórico. Prioridade máxima de produção e estoque.</Alert>
            <Alert icon="📈" cor={C.dourado}><strong>Index 26</strong> teve o maior pico isolado (1.280L em março). Demanda oscilante — provável cliente grande com ciclo irregular. Monitorar de perto.</Alert>
            <Alert icon="⬆️" cor={C.success}><strong>Index 21</strong> cresceu de 60L para 395L no período (+558%). Tendência sólida — aumentar lote de produção a partir de julho.</Alert>
            <Alert icon="⚠️" cor={C.warn}><strong>Index 15 Universal</strong> explodiu de 0 para 260L em junho. Pode indicar novo cliente ou demanda emergente — monitorar julho com atenção.</Alert>
            <Alert icon="🔴" cor={C.danger}><strong>Index 38 Silicone</strong> zerou em todos os 5 meses. Avaliar migração para produção exclusiva sob pedido — libera capacidade produtiva.</Alert>
          </div>
        )}

        {/* ══ HISTÓRICO ══ */}
        {tab==="historico"&&(
          <div style={{animation:"fadeIn .3s ease"}}>
            <ST>Evolução por Fluido</ST>
            <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:18}}>
              {["Todos","Arterial","Cavitário","Universal","Especial"].map(f=>(
                <button key={f} style={filSt(f)} onClick={()=>setFiltro(f)}>{f}</button>
              ))}
            </div>
            <ChartCard h={340}>
              <LineChart data={dadosLinha}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.card2}/>
                <XAxis dataKey="mes" tick={{fill:C.sub,fontSize:12}}/>
                <YAxis tick={{fill:C.sub,fontSize:11}} tickFormatter={v=>`${v.toLocaleString()} L`}/>
                <Tooltip content={<CT/>}/>
                <Legend wrapperStyle={{color:C.sub,fontSize:12,paddingTop:12}}/>
                {fluFil.filter(f=>f.dados.some(v=>v>0)).map(f=>(
                  <Line key={f.sku} type="monotone" dataKey={f.nome} stroke={f.cor} strokeWidth={2.5}
                    dot={{r:5,fill:f.cor,strokeWidth:0}} activeDot={{r:7}}/>
                ))}
              </LineChart>
            </ChartCard>

            <ST>Tabela Completa</ST>
            <TTable headers={["SKU","Produto","Tipo","Fev","Mar","Abr","Mai","Jun","Média","Pico","Tend."]}>
              {FLUIDOS.map((f,i)=>{
                const t=tend(f.dados);
                return(
                  <tr key={f.sku} style={{borderBottom:`1px solid rgba(61,28,10,.8)`,background:i%2===0?C.card:"rgba(42,18,6,.5)"}}>
                    <td style={{...tdS,...mono,color:f.cor,fontWeight:700}}>{f.sku}</td>
                    <td style={{...tdS,fontWeight:500}}>{f.full}</td>
                    <td style={tdS}><Badge tipo={f.tipo}/></td>
                    {f.dados.map((v,j)=><td key={j} style={{...tdS,...mono,color:v===0?"#555":C.texto,textAlign:"right"}}>{v===0?"—":fmt(v)}</td>)}
                    <td style={{...tdS,...mono,color:C.claro,fontWeight:700,textAlign:"right"}}>{media(f.dados).toFixed(0)}</td>
                    <td style={{...tdS,...mono,color:C.sub,textAlign:"right"}}>{fmt(pico(f.dados))}</td>
                    <td style={{...tdS,color:t.cor,fontWeight:700,textAlign:"center"}}>{t.dir} {t.pct.toFixed(0)}%</td>
                  </tr>
                );
              })}
              <tr style={{background:C.marrom}}>
                <td colSpan={3} style={{...tdS,color:C.claro,fontWeight:700}}>TOTAL MENSAL</td>
                {TOTAIS_MES.map((t,i)=><td key={i} style={{...tdS,...mono,color:C.claro,fontWeight:700,textAlign:"right"}}>{fmt(t.total)}</td>)}
                <td style={{...tdS,...mono,color:C.claro,fontWeight:700,textAlign:"right"}}>{(TOTAL_HIST/5).toFixed(0)}</td>
                <td style={{...tdS,...mono,color:C.claro,fontWeight:700,textAlign:"right"}}>{fmt(Math.max(...TOTAIS_MES.map(t=>t.total)))}</td>
                <td/>
              </tr>
            </TTable>
          </div>
        )}

        {/* ══ RANKING ══ */}
        {tab==="ranking"&&(
          <div style={{animation:"fadeIn .3s ease"}}>
            <ST>Volume Total por Fluido (5 meses)</ST>
            <ChartCard h={320}>
              <BarChart data={ranked} layout="vertical" barSize={20}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.card2} horizontal={false}/>
                <XAxis type="number" tick={{fill:C.sub,fontSize:11}} tickFormatter={v=>`${v.toLocaleString()} L`}/>
                <YAxis type="category" dataKey="nome" tick={{fill:C.texto,fontSize:12,fontWeight:600}} width={80}/>
                <Tooltip content={<CT/>}/>
                <Bar dataKey="total5" name="Total 5 meses" radius={[0,8,8,0]}>
                  {ranked.map((f,i)=><Cell key={i} fill={f.cor}/>)}
                </Bar>
              </BarChart>
            </ChartCard>

            <ST>Participação por Produto</ST>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(210px,1fr))",gap:12}}>
              {ranked.map((f,i)=>{
                const pct=(f.total5/TOTAL_HIST*100);
                const acum=ranked.slice(0,i+1).reduce((s,x)=>s+x.total5,0)/TOTAL_HIST*100;
                const isCore=acum<=80;
                return(
                  <div key={f.sku} style={{background:C.card,border:`1px solid rgba(184,150,12,.1)`,
                    borderRadius:12,padding:"16px 18px",borderLeft:`4px solid ${f.cor}`,transition:"transform .2s"}}
                    onMouseEnter={e=>e.currentTarget.style.transform="translateY(-3px)"}
                    onMouseLeave={e=>e.currentTarget.style.transform=""}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                      <span style={{color:C.muted,fontSize:12}}>#{i+1}</span>
                      {isCore&&<span style={{background:"rgba(39,174,96,.15)",color:C.success,fontSize:9,padding:"2px 8px",borderRadius:8,fontWeight:700}}>CORE</span>}
                    </div>
                    <p style={{color:C.texto,fontSize:13,fontWeight:700,margin:"0 0 3px"}}>{f.full}</p>
                    <p style={{margin:"0 0 10px"}}><Badge tipo={f.tipo}/></p>
                    <p style={{color:f.cor,fontSize:22,fontWeight:800,margin:"0 0 6px",...mono}}>{pct.toFixed(1)}%</p>
                    <div style={{background:C.escuro,borderRadius:4,height:6,overflow:"hidden",marginBottom:6}}>
                      <div style={{width:`${Math.min(pct*2.8,100)}%`,height:"100%",background:f.cor,borderRadius:4}}/>
                    </div>
                    <p style={{color:C.sub,fontSize:11,margin:0,...mono}}>{fmt(f.total5)} L</p>
                  </div>
                );
              })}
            </div>

            <ST>Análise 80/20 — Fluidos CORE</ST>
            <div style={{background:C.card,border:`1px solid rgba(184,150,12,.12)`,borderRadius:14,padding:"24px"}}>
              {(()=>{let ac=0;return ranked.map((f,i)=>{
                ac+=f.total5/TOTAL_HIST*100;
                const isCore=ac<=80;
                return(
                  <div key={f.sku} style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
                    <span style={{color:C.muted,fontSize:11,width:24}}>#{i+1}</span>
                    <span style={{fontSize:13,fontWeight:isCore?700:400,color:isCore?f.cor:"#555",width:110}}>{f.nome}</span>
                    <div style={{flex:1,background:C.escuro,borderRadius:4,height:8}}>
                      <div style={{width:`${f.total5/ranked[0].total5*100}%`,height:"100%",background:isCore?f.cor:"#333",borderRadius:4}}/>
                    </div>
                    <span style={{...mono,fontSize:12,color:isCore?C.claro:"#555",width:48,textAlign:"right"}}>{(f.total5/TOTAL_HIST*100).toFixed(1)}%</span>
                    {isCore
                      ?<span style={{background:"rgba(39,174,96,.15)",color:C.success,fontSize:9,padding:"2px 8px",borderRadius:8,fontWeight:700,width:44}}>CORE</span>
                      :<span style={{width:44}}/>}
                  </div>
                );
              });})()}
              <p style={{color:C.muted,fontSize:12,marginTop:16,paddingTop:12,borderTop:`1px solid ${C.marrom}`}}>
                ✦ Produtos <span style={{color:C.success,fontWeight:700}}>CORE</span> representam ~80% do volume. Nunca podem faltar em estoque.
              </p>
            </div>
          </div>
        )}

        {/* ══ JULHO ══ */}
        {tab==="julho"&&(
          <div style={{animation:"fadeIn .3s ease"}}>
            <ST>Planejamento — Julho 2026</ST>
            <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
              <StatCard label="Total a Produzir" value={TOTAL_JUL} sub="litros · base +20%" accent={C.claro} animate/>
              <StatCard label="Fluidos Ativos" value={julRanked.length} sub="com demanda prevista" accent={C.success}/>
              <StatCard label="Sem Demanda" value="1" sub="Index 38 · zero histórico" accent={C.danger}/>
              <StatCard label="Segurança" value="+20%" sub="aplicado sobre a base" accent={C.dourado}/>
            </div>

            <ST>Volume por Fluido — Julho</ST>
            <ChartCard h={300}>
              <BarChart data={julRanked} barSize={34}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.card2}/>
                <XAxis dataKey="nome" tick={{fill:C.sub,fontSize:11}}/>
                <YAxis tick={{fill:C.sub,fontSize:11}} tickFormatter={v=>`${v.toLocaleString()} L`}/>
                <Tooltip content={<CT/>}/>
                <Bar dataKey="jul" name="Produzir (L)" radius={[8,8,0,0]}>
                  {julRanked.map((f,i)=><Cell key={i} fill={f.cor}/>)}
                </Bar>
              </BarChart>
            </ChartCard>

            <ST>Prioridade de Produção</ST>
            <TTable headers={["Prioridade","Produto","Tipo","Média 3m","Prev. Julho","Pico Hist.","Quando Produzir"]}>
              {julRanked.map((f,i)=>{
                const m3=(f.dados[2]+f.dados[3]+f.dados[4])/3;
                const pk=pico(f.dados);
                const quando=i<2?"Semana 1 — Primeiro":i<5?"Semana 1 – 2":i<9?"Semana 2 – 3":"Semana 3 – 4";
                return(
                  <tr key={f.sku} style={{borderBottom:`1px solid rgba(61,28,10,.8)`,background:i%2===0?C.card:"rgba(42,18,6,.5)"}}>
                    <td style={tdS}><Prio i={i}/></td>
                    <td style={tdS}><span style={{fontWeight:600}}>{f.full}</span><br/><span style={{color:C.muted,fontSize:11,...mono}}>{f.sku}</span></td>
                    <td style={tdS}><Badge tipo={f.tipo}/></td>
                    <td style={{...tdS,...mono,textAlign:"right",color:C.sub}}>{m3.toFixed(0)} L</td>
                    <td style={{...tdS,...mono,textAlign:"right",color:f.cor,fontWeight:700,fontSize:15}}>{fmt(f.jul)} L</td>
                    <td style={{...tdS,...mono,textAlign:"right",color:C.muted}}>{fmt(pk)} L</td>
                    <td style={{...tdS,color:i<2?C.danger:i<5?C.warn:C.success,fontSize:12}}>{quando}</td>
                  </tr>
                );
              })}
            </TTable>

            <ST>Sequência Semanal</ST>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
              {[
                {sem:"Semana 1",dias:"01–04/Jul",foco:"Core da operação — maiores volumes primeiro",items:[{n:"Index 30 Fluido Cavitário",v:2590,c:"#1A6EB5"},{n:"Index 32 Fluido Arterial",v:2130,c:"#C0392B"}]},
                {sem:"Semana 2",dias:"07–11/Jul",foco:"Volume alto — arteriais e cavitários",items:[{n:"Index 26 Fluido Arterial",v:904,c:"#E67E22"},{n:"Index 20 Fluido Cavitário",v:476,c:"#3498DB"},{n:"Index 40 Plus Cavitário",v:444,c:"#2980B9"},{n:"Index 34 Fluido Arterial",v:440,c:"#D35400"}]},
                {sem:"Semana 3",dias:"14–18/Jul",foco:"Volume médio — completar portfólio",items:[{n:"Index 21 Fluido Arterial",v:426,c:"#E74C3C"},{n:"Index 37 Fluido Cavitário",v:224,c:"#5DADE2"},{n:"Index 14 Fluido Arterial",v:260,c:"#EC7063"}]},
                {sem:"Semana 4",dias:"21–25/Jul",foco:"Baixo volume + ajustes finais",items:[{n:"SA Solvente Arterial",v:159,c:"#A569BD"},{n:"Index 15 Fluido Universal",v:120,c:"#B8960C"},{n:"Index 14 Plus",v:92,c:"#F1948A"},{n:"CA Corante Arterial",v:25,c:"#8E44AD"}]},
              ].map((s,i)=>(
                <div key={i} style={{background:C.card,border:`1px solid rgba(184,150,12,.12)`,borderRadius:14,padding:"20px",transition:"transform .2s"}}
                  onMouseEnter={e=>e.currentTarget.style.transform="translateY(-2px)"}
                  onMouseLeave={e=>e.currentTarget.style.transform=""}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6,paddingBottom:12,borderBottom:`1px solid rgba(184,150,12,.1)`}}>
                    <span style={{fontFamily:"'Cinzel',serif",fontSize:14,fontWeight:700,color:C.claro}}>{s.sem}</span>
                    <span style={{fontSize:11,color:C.muted,...mono}}>{s.dias}</span>
                  </div>
                  <p style={{fontSize:11,color:C.muted,fontStyle:"italic",margin:"0 0 12px"}}>{s.foco}</p>
                  {s.items.map((it,j)=>(
                    <div key={j} style={{display:"flex",justifyContent:"space-between",alignItems:"center",
                      background:C.medio,borderRadius:8,padding:"8px 12px",marginBottom:6,borderLeft:`3px solid ${it.c}`,transition:"background .15s"}}>
                      <span style={{fontSize:13,color:C.texto}}>{it.n}</span>
                      <span style={{...mono,fontSize:13,fontWeight:700,color:it.c}}>{fmt(it.v)} L</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      <style>{`
        @keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        *{-webkit-tap-highlight-color:transparent}
        body{overflow-x:hidden}
        ::-webkit-scrollbar{width:5px;height:5px}
        ::-webkit-scrollbar-track{background:#1A0A03}
        ::-webkit-scrollbar-thumb{background:#3D1C0A;border-radius:3px}
        ::-webkit-scrollbar-thumb:hover{background:#B8960C}
        @media(max-width:768px){
          div[style*="gap:12px"][style*="flex-wrap"]{flex-direction:column}
          div[style*="grid-template-columns:1fr 1fr"]{grid-template-columns:1fr!important}
        }
      `}</style>
    </div>
  );
}
