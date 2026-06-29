import React, { useState, useMemo, useEffect } from "react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Cell, Tooltip, ReferenceLine,
} from "recharts";
import {
  ChefHat, Boxes, Calculator, ClipboardList, CalendarClock, Plug,
  AlertTriangle, TrendingDown, TrendingUp, Snowflake, Refrigerator, Package,
  Check, X, RefreshCw, Send, Search, Circle, ArrowRight, Flame,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  MISE — kitchen ops prototype (mock data)                           */
/* ------------------------------------------------------------------ */

const PALETTE = {
  steel900: "#191b1d", steel800: "#212427", steel700: "#2b2f33",
  steel600: "#393e44", steel500: "#4b5158", steel400: "#6c727a",
  docket: "#f5f1e6", docketLine: "#e2dccb", ink: "#1a1c1e",
  amber: "#ff7a18", amberDeep: "#d9590a", green: "#2f9e5b",
  greenDeep: "#1f7a44", red: "#d83a26", redDeep: "#b22a18",
  blue: "#3a73e8", paper: "#fbfaf5",
};

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap');
* { box-sizing: border-box; }
.mise-root {
  --amber:${PALETTE.amber}; --green:${PALETTE.green}; --red:${PALETTE.red};
  font-family:'Inter',system-ui,sans-serif; color:${PALETTE.ink};
  background:${PALETTE.steel900}; min-height:100vh; display:flex;
  -webkit-font-smoothing:antialiased;
}
.disp { font-family:'Barlow Condensed','Inter',sans-serif; text-transform:uppercase; letter-spacing:.02em; }
.mono { font-family:'JetBrains Mono',monospace; font-variant-numeric:tabular-nums; }

/* rail */
.rail { width:84px; background:${PALETTE.steel800}; border-right:1px solid ${PALETTE.steel700};
  display:flex; flex-direction:column; align-items:center; padding:14px 0; flex-shrink:0; gap:4px; }
.rail-logo { width:46px; height:46px; border-radius:11px; background:${PALETTE.amber};
  display:grid; place-items:center; margin-bottom:14px; box-shadow:0 0 0 3px rgba(255,122,24,.18); }
.rail-btn { width:60px; height:58px; border:none; background:transparent; color:${PALETTE.steel400};
  border-radius:11px; display:flex; flex-direction:column; align-items:center; justify-content:center;
  gap:4px; cursor:pointer; font-size:10px; font-weight:600; letter-spacing:.04em; transition:.15s; }
.rail-btn:hover { background:${PALETTE.steel700}; color:#cfd3d8; }
.rail-btn.on { background:${PALETTE.steel700}; color:#fff; }
.rail-btn.on span.tick { position:absolute; }
.rail-btn .lbl { text-transform:uppercase; }

/* shell */
.shell { flex:1; display:flex; flex-direction:column; min-width:0; }
.topbar { height:64px; background:${PALETTE.steel800}; border-bottom:1px solid ${PALETTE.steel700};
  display:flex; align-items:center; padding:0 24px; gap:20px; color:#e7e9ec; flex-shrink:0; }
.venue { display:flex; flex-direction:column; line-height:1; }
.venue b { font-family:'Barlow Condensed'; font-size:21px; letter-spacing:.03em; text-transform:uppercase; color:#fff; }
.venue small { font-size:11px; color:${PALETTE.steel400}; margin-top:3px; letter-spacing:.02em; }
.live-pill { margin-left:auto; display:flex; align-items:center; gap:18px; }
.live-stat { display:flex; flex-direction:column; align-items:flex-end; line-height:1.1; }
.live-stat .v { font-family:'JetBrains Mono'; font-size:18px; font-weight:600; color:#fff; }
.live-stat .k { font-size:9px; text-transform:uppercase; letter-spacing:.08em; color:${PALETTE.steel400}; }
.dot-live { width:7px; height:7px; border-radius:50%; background:${PALETTE.green};
  box-shadow:0 0 0 3px rgba(47,158,91,.25); animation:pulse 2s infinite; }
@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.45} }

/* content */
.content { flex:1; overflow:auto; padding:26px 30px 60px; background:
  linear-gradient(${PALETTE.steel900},${PALETTE.steel900}); }
.page-head { display:flex; align-items:flex-end; gap:14px; margin-bottom:22px; }
.page-head h1 { font-family:'Barlow Condensed'; font-size:34px; text-transform:uppercase;
  letter-spacing:.02em; color:#fff; margin:0; line-height:.9; }
.page-head p { color:${PALETTE.steel400}; font-size:13px; margin:0 0 2px; }

/* docket card */
.docket { background:${PALETTE.docket}; border-radius:3px; position:relative;
  box-shadow:0 1px 0 ${PALETTE.docketLine}, 0 8px 22px rgba(0,0,0,.28);
  background-image:repeating-linear-gradient(${PALETTE.docket} 0 27px, ${PALETTE.docketLine} 27px 28px); }
.docket::before, .docket::after { content:""; position:absolute; top:-5px; height:9px;
  background:radial-gradient(circle at 5px 9px, transparent 5px, ${PALETTE.docket} 5px);
  left:0; right:0; background-size:11px 9px; background-repeat:repeat-x; }
.card { background:${PALETTE.docket}; border:1px solid ${PALETTE.docketLine}; border-radius:8px; }

/* grids + tiles */
.grid { display:grid; gap:16px; }
.tile { background:${PALETTE.docket}; border-radius:9px; padding:16px 18px;
  border:1px solid ${PALETTE.docketLine}; box-shadow:0 6px 16px rgba(0,0,0,.22); }
.tile .lab { font-size:10px; text-transform:uppercase; letter-spacing:.09em; color:#8a8472; font-weight:600; }
.tile .big { font-family:'JetBrains Mono'; font-size:28px; font-weight:600; margin-top:4px; }
.tile .sub { font-size:12px; color:#6f6a5c; margin-top:3px; display:flex; align-items:center; gap:5px; }

.badge { display:inline-flex; align-items:center; gap:4px; font-size:10px; font-weight:700;
  text-transform:uppercase; letter-spacing:.05em; padding:3px 7px; border-radius:5px; }
.b-86 { background:${PALETTE.red}; color:#fff; }
.b-low { background:#fbe3c4; color:${PALETTE.amberDeep}; }
.b-ok { background:#d6efdf; color:${PALETTE.greenDeep}; }
.b-blue { background:#dbe6fd; color:${PALETTE.blue}; }

/* tables */
table.t { width:100%; border-collapse:collapse; }
.t th { text-align:left; font-size:10px; text-transform:uppercase; letter-spacing:.07em;
  color:#8a8472; font-weight:700; padding:9px 12px; border-bottom:2px solid ${PALETTE.docketLine}; }
.t td { padding:11px 12px; border-bottom:1px solid ${PALETTE.docketLine}; font-size:13px; }
.t tr:last-child td { border-bottom:none; }
.t tr.row:hover { background:#efe9da; }
.num { font-family:'JetBrains Mono'; font-variant-numeric:tabular-nums; }

/* misc controls */
.seg { display:inline-flex; background:${PALETTE.steel700}; border-radius:8px; padding:3px; gap:2px; }
.seg button { border:none; background:transparent; color:${PALETTE.steel400}; font-size:12px;
  font-weight:600; padding:6px 13px; border-radius:6px; cursor:pointer; }
.seg button.on { background:${PALETTE.docket}; color:${PALETTE.ink}; }
.btn { border:none; border-radius:8px; font-weight:600; font-size:13px; cursor:pointer;
  padding:9px 15px; display:inline-flex; align-items:center; gap:7px; transition:.15s; }
.btn-amber { background:${PALETTE.amber}; color:#fff; }
.btn-amber:hover { background:${PALETTE.amberDeep}; }
.btn-ghost { background:transparent; color:#cfd3d8; border:1px solid ${PALETTE.steel600}; }
.btn-ghost:hover { background:${PALETTE.steel700}; }
.search { display:flex; align-items:center; gap:8px; background:${PALETTE.docket};
  border:1px solid ${PALETTE.docketLine}; border-radius:8px; padding:8px 12px; }
.search input { border:none; background:transparent; outline:none; font-size:13px; width:170px; color:${PALETTE.ink}; }
.bar { height:7px; border-radius:4px; background:${PALETTE.docketLine}; overflow:hidden; }
.bar > span { display:block; height:100%; border-radius:4px; }

.section-label { font-family:'Barlow Condensed'; text-transform:uppercase; letter-spacing:.05em;
  font-size:16px; color:#cfd3d8; margin:0 0 12px; display:flex; align-items:center; gap:8px; }

/* integration cards */
.intg { padding:18px; border-radius:11px; border:1px solid ${PALETTE.docketLine};
  background:${PALETTE.docket}; display:flex; flex-direction:column; gap:12px; }
.intg .logo { width:42px; height:42px; border-radius:9px; display:grid; place-items:center;
  font-family:'Barlow Condensed'; font-weight:700; font-size:20px; color:#fff; }
.kv { display:flex; justify-content:space-between; font-size:12px; padding:5px 0; border-bottom:1px dashed ${PALETTE.docketLine}; }
.kv:last-child { border-bottom:none; }
.kv span:first-child { color:#8a8472; }
.slider { width:100%; accent-color:${PALETTE.amber}; }
.toast { position:fixed; bottom:24px; left:50%; transform:translateX(-50%);
  background:${PALETTE.ink}; color:#fff; padding:12px 20px; border-radius:10px; font-size:13px;
  display:flex; align-items:center; gap:9px; box-shadow:0 10px 30px rgba(0,0,0,.4); z-index:50; }
`;

/* ---------------------------- mock data --------------------------- */

const SUPPLIERS = {
  vics: { name: "Vic's Meat", color: PALETTE.red, cutoff: "2:00pm daily" },
  ocean: { name: "Ocean Made Seafood", color: PALETTE.blue, cutoff: "11:00am daily" },
  bidfood: { name: "Bidfood", color: "#7a4fd0", cutoff: "4:00pm Mon/Wed/Fri" },
  lamanna: { name: "Lamanna Direct", color: PALETTE.green, cutoff: "5:00am daily" },
  dairy: { name: "Dairy Fresh", color: PALETTE.amber, cutoff: "1:00pm daily" },
};

const LOC = { cold: "Cold room", dry: "Dry store", freezer: "Freezer" };

// ingredients: cost = AUD per unit; onHand / par in that unit
const ING = [
  { id: "beef", name: "Scotch fillet", sup: "vics", unit: "kg", cost: 42.5, onHand: 8.2, par: 12, loc: "cold", pack: 2 },
  { id: "guan", name: "Guanciale", sup: "vics", unit: "kg", cost: 28.0, onHand: 1.5, par: 3, loc: "cold", pack: 1 },
  { id: "barra", name: "Barramundi fillet", sup: "ocean", unit: "kg", cost: 32.0, onHand: 4.5, par: 8, loc: "cold", pack: 1 },
  { id: "prawn", name: "King prawns", sup: "ocean", unit: "kg", cost: 38.0, onHand: 0, par: 5, loc: "freezer", pack: 1 },
  { id: "eggs", name: "Free-range eggs", sup: "dairy", unit: "ea", cost: 0.57, onHand: 108, par: 180, loc: "cold", pack: 30 },
  { id: "butter", name: "Cultured butter", sup: "dairy", unit: "kg", cost: 14.5, onHand: 6, par: 6, loc: "cold", pack: 1 },
  { id: "cream", name: "Pure cream", sup: "dairy", unit: "L", cost: 5.6, onHand: 5, par: 8, loc: "cold", pack: 2 },
  { id: "mozz", name: "Fior di latte", sup: "dairy", unit: "kg", cost: 13.5, onHand: 3, par: 5, loc: "cold", pack: 1 },
  { id: "pecorino", name: "Pecorino", sup: "bidfood", unit: "kg", cost: 39.0, onHand: 1.8, par: 3, loc: "cold", pack: 1 },
  { id: "flour", name: "00 flour", sup: "bidfood", unit: "kg", cost: 2.4, onHand: 22, par: 25, loc: "dry", pack: 12.5 },
  { id: "evoo", name: "Extra virgin olive oil", sup: "bidfood", unit: "L", cost: 12.0, onHand: 7, par: 8, loc: "dry", pack: 4 },
  { id: "spag", name: "Spaghetti", sup: "bidfood", unit: "kg", cost: 3.1, onHand: 12, par: 15, loc: "dry", pack: 5 },
  { id: "tomato", name: "Roma tomatoes", sup: "lamanna", unit: "kg", cost: 5.2, onHand: 3.5, par: 10, loc: "cold", pack: 5 },
  { id: "basil", name: "Basil", sup: "lamanna", unit: "bunch", cost: 2.1, onHand: 4, par: 10, loc: "cold", pack: 1 },
  { id: "rocket", name: "Rocket", sup: "lamanna", unit: "kg", cost: 9.5, onHand: 1.2, par: 4, loc: "cold", pack: 1 },
  { id: "potato", name: "Desiree potatoes", sup: "lamanna", unit: "kg", cost: 2.8, onHand: 14, par: 20, loc: "dry", pack: 10 },
  { id: "lemon", name: "Lemons", sup: "lamanna", unit: "kg", cost: 4.4, onHand: 2, par: 6, loc: "cold", pack: 5 },
];

const ingById = Object.fromEntries(ING.map((i) => [i.id, i]));

// menu items: recipe = [{ i: ingredientId, q: qty in ingredient.unit }]
const MENU = [
  { id: "scotch", name: "300g Scotch fillet", cat: "Mains", price: 46, sold: 38,
    recipe: [{ i: "beef", q: 0.3 }, { i: "potato", q: 0.2 }, { i: "butter", q: 0.03 }, { i: "rocket", q: 0.05 }] },
  { id: "barra", name: "Barramundi, salsa verde", cat: "Mains", price: 38, sold: 41,
    recipe: [{ i: "barra", q: 0.22 }, { i: "evoo", q: 0.03 }, { i: "lemon", q: 0.05 }, { i: "basil", q: 0.1 }] },
  { id: "carb", name: "Spaghetti carbonara", cat: "Pasta", price: 32, sold: 56,
    recipe: [{ i: "spag", q: 0.12 }, { i: "guan", q: 0.05 }, { i: "eggs", q: 2 }, { i: "pecorino", q: 0.04 }] },
  { id: "prawnlin", name: "Prawn linguine", cat: "Pasta", price: 36, sold: 0,
    recipe: [{ i: "spag", q: 0.12 }, { i: "prawn", q: 0.15 }, { i: "tomato", q: 0.1 }, { i: "evoo", q: 0.03 }] },
  { id: "margh", name: "Margherita pizza", cat: "Pizza", price: 24, sold: 47,
    recipe: [{ i: "flour", q: 0.25 }, { i: "tomato", q: 0.15 }, { i: "mozz", q: 0.12 }, { i: "basil", q: 0.04 }] },
];

function cogs(item) {
  return item.recipe.reduce((s, r) => s + ingById[r.i].cost * r.q, 0);
}
function stockStatus(i) {
  if (i.onHand <= 0) return "86";
  if (i.onHand < i.par) return "low";
  return "ok";
}

// roster / sales forecast
const FORECAST = [
  { day: "Mon", covers: 0, closed: true },
  { day: "Tue", covers: 95 },
  { day: "Wed", covers: 112 },
  { day: "Thu", covers: 138 },
  { day: "Fri", covers: 206 },
  { day: "Sat", covers: 248 },
  { day: "Sun", covers: 164 },
];
const AVG_SPEND = 68;
const ROLES = [
  { role: "Head chef", rate: 42, base: 1 },
  { role: "Sous chef", rate: 38, base: 1 },
  { role: "Chef de partie", rate: 34, base: 1 },
  { role: "Commis", rate: 29, base: 1 },
  { role: "Kitchen hand", rate: 28, base: 1 },
];

/* --------------------------- small bits --------------------------- */
const money = (n) => "$" + n.toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money0 = (n) => "$" + Math.round(n).toLocaleString("en-AU");

function Tile({ lab, big, sub, subColor, accent }) {
  return (
    <div className="tile" style={accent ? { borderTop: `3px solid ${accent}` } : undefined}>
      <div className="lab">{lab}</div>
      <div className="big mono">{big}</div>
      {sub && <div className="sub" style={subColor ? { color: subColor } : undefined}>{sub}</div>}
    </div>
  );
}

/* ------------------------------ pages ----------------------------- */

function Service({ covers }) {
  const lowItems = ING.filter((i) => stockStatus(i) !== "ok");
  const eightySix = MENU.filter((m) => m.recipe.some((r) => ingById[r.i].onHand <= 0));
  const todaySales = MENU.reduce((s, m) => s + m.price * m.sold, 0);
  const todayCogs = MENU.reduce((s, m) => s + cogs(m) * m.sold, 0);
  const fcPct = (todayCogs / todaySales) * 100;

  return (
    <>
      <div className="page-head">
        <h1>Service</h1>
        <p>Friday — dinner · pulling live from Lightspeed</p>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "repeat(4,1fr)", marginBottom: 22 }}>
        <Tile lab="Covers today" big={covers} accent={PALETTE.amber}
          sub={<><TrendingUp size={13} color={PALETTE.green} /> +12% vs last Fri</>} subColor={PALETTE.greenDeep} />
        <Tile lab="Sales (so far)" big={money0(todaySales)} accent={PALETTE.green}
          sub={<>{MENU.reduce((s, m) => s + m.sold, 0)} dishes fired</>} />
        <Tile lab="Food cost %" big={fcPct.toFixed(1) + "%"} accent={fcPct > 35 ? PALETTE.red : PALETTE.green}
          sub={fcPct > 35
            ? <><TrendingUp size={13} color={PALETTE.red} /> over 35% target</>
            : <><Check size={13} color={PALETTE.green} /> on target</>}
          subColor={fcPct > 35 ? PALETTE.redDeep : PALETTE.greenDeep} />
        <Tile lab="Items 86'd" big={eightySix.length} accent={PALETTE.red}
          sub={eightySix.length ? eightySix.map((m) => m.name).join(", ") : "all on"} subColor={PALETTE.redDeep} />
      </div>

      <div className="grid" style={{ gridTemplateColumns: "1.4fr 1fr", alignItems: "start" }}>
        <div>
          <div className="section-label"><AlertTriangle size={16} color={PALETTE.amber} /> Prep & reorder alerts</div>
          <div className="card">
            <table className="t">
              <thead><tr><th>Item</th><th>Location</th><th>On hand</th><th>Par</th><th>Status</th></tr></thead>
              <tbody>
                {lowItems.map((i) => {
                  const st = stockStatus(i);
                  return (
                    <tr className="row" key={i.id}>
                      <td style={{ fontWeight: 600 }}>{i.name}</td>
                      <td style={{ color: "#8a8472" }}>{LOC[i.loc]}</td>
                      <td className="num">{i.onHand} {i.unit}</td>
                      <td className="num" style={{ color: "#8a8472" }}>{i.par} {i.unit}</td>
                      <td>{st === "86"
                        ? <span className="badge b-86"><Flame size={11} /> 86</span>
                        : <span className="badge b-low">Low</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <div className="section-label"><ChefHat size={16} color={PALETTE.amber} /> Top sellers tonight</div>
          <div className="card" style={{ padding: "6px 4px" }}>
            {[...MENU].sort((a, b) => b.sold - a.sold).map((m) => {
              const max = Math.max(...MENU.map((x) => x.sold));
              const fc = (cogs(m) / m.price) * 100;
              return (
                <div key={m.id} style={{ padding: "10px 14px", borderBottom: `1px solid ${PALETTE.docketLine}` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{m.name}</span>
                    <span className="num" style={{ fontSize: 13 }}>{m.sold} sold</span>
                  </div>
                  <div className="bar">
                    <span style={{ width: `${(m.sold / max) * 100 || 2}%`,
                      background: fc > 35 ? PALETTE.red : PALETTE.green }} />
                  </div>
                  <div style={{ fontSize: 11, color: "#8a8472", marginTop: 4 }}>
                    {money(m.price)} · {fc.toFixed(0)}% food cost
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}

function Inventory() {
  const [q, setQ] = useState("");
  const [loc, setLoc] = useState("all");
  const rows = ING.filter((i) =>
    (loc === "all" || i.loc === loc) && i.name.toLowerCase().includes(q.toLowerCase()));
  const locIcon = { cold: <Refrigerator size={13} />, dry: <Package size={13} />, freezer: <Snowflake size={13} /> };

  return (
    <>
      <div className="page-head">
        <h1>Inventory</h1>
        <p>Stock synced from Lightspeed · last count Thu 9:40pm</p>
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center" }}>
        <div className="search">
          <Search size={15} color="#8a8472" />
          <input placeholder="Find an item…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="seg">
          {[["all", "All"], ["cold", "Cold room"], ["dry", "Dry store"], ["freezer", "Freezer"]].map(([k, l]) => (
            <button key={k} className={loc === k ? "on" : ""} onClick={() => setLoc(k)}>{l}</button>
          ))}
        </div>
      </div>

      <div className="card">
        <table className="t">
          <thead>
            <tr><th>Item</th><th>Supplier</th><th>Location</th><th>On hand</th><th>Par</th>
              <th style={{ width: 160 }}>Level</th><th>Unit cost</th><th>Status</th></tr>
          </thead>
          <tbody>
            {rows.map((i) => {
              const st = stockStatus(i);
              const pct = Math.min(100, (i.onHand / i.par) * 100);
              return (
                <tr className="row" key={i.id}>
                  <td style={{ fontWeight: 600 }}>{i.name}</td>
                  <td style={{ color: "#8a8472" }}>{SUPPLIERS[i.sup].name}</td>
                  <td><span style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "#8a8472" }}>
                    {locIcon[i.loc]} {LOC[i.loc]}</span></td>
                  <td className="num">{i.onHand} {i.unit}</td>
                  <td className="num" style={{ color: "#8a8472" }}>{i.par}</td>
                  <td><div className="bar"><span style={{ width: `${pct || 2}%`,
                    background: st === "86" ? PALETTE.red : st === "low" ? PALETTE.amber : PALETTE.green }} /></div></td>
                  <td className="num">{money(i.cost)}</td>
                  <td>{st === "86" ? <span className="badge b-86"><Flame size={11} /> 86</span>
                    : st === "low" ? <span className="badge b-low">Low</span>
                      : <span className="badge b-ok">OK</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Costing() {
  const [target, setTarget] = useState(32);
  const [view, setView] = useState("menu");

  return (
    <>
      <div className="page-head">
        <h1>Costing</h1>
        <p>Live COGS rolled up from supplier pricing — every recipe re-costs when a price changes</p>
        <div className="seg" style={{ marginLeft: "auto" }}>
          <button className={view === "menu" ? "on" : ""} onClick={() => setView("menu")}>Menu & COGS</button>
          <button className={view === "sup" ? "on" : ""} onClick={() => setView("sup")}>Supplier pricing</button>
        </div>
      </div>

      {view === "menu" ? (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16, color: "#cfd3d8" }}>
            <span style={{ fontSize: 13 }}>Target food cost</span>
            <input className="slider" style={{ maxWidth: 220 }} type="range" min={25} max={40}
              value={target} onChange={(e) => setTarget(+e.target.value)} />
            <span className="mono" style={{ color: "#fff", fontWeight: 600 }}>{target}%</span>
            <span style={{ fontSize: 12, color: PALETTE.steel400 }}>— items above this are flagged red</span>
          </div>

          <div className="card">
            <table className="t">
              <thead>
                <tr><th>Dish</th><th>Menu price</th><th>Plate COGS</th><th>Food cost %</th>
                  <th>GP $</th><th>GP %</th><th>Sold (wk)</th><th>Status</th></tr>
              </thead>
              <tbody>
                {MENU.map((m) => {
                  const c = cogs(m);
                  const fc = (c / m.price) * 100;
                  const gp = m.price - c;
                  const over = fc > target;
                  const off = m.recipe.some((r) => ingById[r.i].onHand <= 0);
                  return (
                    <tr className="row" key={m.id}>
                      <td style={{ fontWeight: 600 }}>{m.name}
                        <span style={{ color: "#8a8472", fontWeight: 400 }}> · {m.cat}</span></td>
                      <td className="num">{money(m.price)}</td>
                      <td className="num">{money(c)}</td>
                      <td className="num" style={{ color: over ? PALETTE.redDeep : PALETTE.greenDeep, fontWeight: 600 }}>
                        {fc.toFixed(1)}%</td>
                      <td className="num">{money(gp)}</td>
                      <td className="num">{(100 - fc).toFixed(0)}%</td>
                      <td className="num">{m.sold}</td>
                      <td>{off ? <span className="badge b-86"><Flame size={11} /> 86</span>
                        : over ? <span className="badge b-low"><TrendingUp size={11} /> High</span>
                          : <span className="badge b-ok">Healthy</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p style={{ color: PALETTE.steel400, fontSize: 12, marginTop: 12 }}>
            COGS is computed from the recipe × current supplier prices. Change a supplier price on the next tab and
            every dish that uses that ingredient re-costs instantly.
          </p>
        </>
      ) : (
        <div className="card">
          <table className="t">
            <thead>
              <tr><th>Ingredient</th><th>Supplier</th><th>Pack size</th><th>Unit cost</th>
                <th>Used in</th><th>Trend</th></tr>
            </thead>
            <tbody>
              {ING.map((i) => {
                const used = MENU.filter((m) => m.recipe.some((r) => r.i === i.id)).length;
                const trend = i.id === "barra" || i.id === "prawn" ? "up" : i.id === "tomato" ? "down" : "flat";
                return (
                  <tr className="row" key={i.id}>
                    <td style={{ fontWeight: 600 }}>{i.name}</td>
                    <td><span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                      <Circle size={8} fill={SUPPLIERS[i.sup].color} color={SUPPLIERS[i.sup].color} />
                      {SUPPLIERS[i.sup].name}</span></td>
                    <td className="num" style={{ color: "#8a8472" }}>{i.pack} {i.unit}</td>
                    <td className="num">{money(i.cost)}/{i.unit}</td>
                    <td className="num">{used} dish{used !== 1 ? "es" : ""}</td>
                    <td>{trend === "up" ? <span style={{ color: PALETTE.redDeep, display: "inline-flex", gap: 4, alignItems: "center", fontSize: 12 }}><TrendingUp size={13} /> rising</span>
                      : trend === "down" ? <span style={{ color: PALETTE.greenDeep, display: "inline-flex", gap: 4, alignItems: "center", fontSize: 12 }}><TrendingDown size={13} /> easing</span>
                        : <span style={{ color: "#8a8472", fontSize: 12 }}>steady</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function Orders({ toast }) {
  // build suggested order: par - onHand, rounded up to pack size
  const initial = useMemo(() => {
    const out = {};
    ING.forEach((i) => {
      if (i.onHand < i.par) {
        const need = i.par - i.onHand;
        const packs = Math.ceil(need / i.pack);
        out[i.id] = packs * i.pack;
      }
    });
    return out;
  }, []);
  const [qty, setQty] = useState(initial);

  const bySupplier = {};
  Object.keys(qty).forEach((id) => {
    const i = ingById[id];
    if (!qty[id]) return;
    (bySupplier[i.sup] ||= []).push({ ...i, order: qty[id] });
  });

  return (
    <>
      <div className="page-head">
        <h1>Orders</h1>
        <p>Auto-built from par levels vs live stock · grouped by supplier</p>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "repeat(2,1fr)" }}>
        {Object.entries(bySupplier).map(([sup, items]) => {
          const total = items.reduce((s, it) => s + it.cost * it.order, 0);
          return (
            <div className="docket" key={sup} style={{ padding: "22px 20px 18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                <div className="disp" style={{ fontSize: 20, fontWeight: 700 }}>{SUPPLIERS[sup].name}</div>
                <Circle size={10} fill={SUPPLIERS[sup].color} color={SUPPLIERS[sup].color} />
              </div>
              <div style={{ fontSize: 11, color: "#8a8472", marginBottom: 12 }}>
                Order cut-off · {SUPPLIERS[sup].cutoff}
              </div>
              <table className="t" style={{ marginBottom: 8 }}>
                <tbody>
                  {items.map((it) => (
                    <tr key={it.id}>
                      <td style={{ padding: "8px 0", border: "none", fontWeight: 600 }}>{it.name}</td>
                      <td style={{ padding: "8px 0", border: "none", textAlign: "right" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                          <input className="num" type="number" min={0} step={it.pack} value={it.order}
                            onChange={(e) => setQty({ ...qty, [it.id]: Math.max(0, +e.target.value) })}
                            style={{ width: 64, padding: "4px 6px", border: `1px solid ${PALETTE.docketLine}`,
                              borderRadius: 6, textAlign: "right", background: PALETTE.paper }} />
                          <span style={{ fontSize: 12, color: "#8a8472", width: 38 }}>{it.unit}</span>
                          <span className="num" style={{ width: 64, textAlign: "right" }}>{money(it.cost * it.order)}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ borderTop: `2px dashed ${PALETTE.docketLine}`, paddingTop: 10,
                display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="disp" style={{ fontSize: 15, fontWeight: 700 }}>Total
                  <span className="num" style={{ marginLeft: 8 }}>{money(total)}</span></span>
                <button className="btn btn-amber" onClick={() => toast(`Order sent to ${SUPPLIERS[sup].name} — ${money(total)}`)}>
                  <Send size={14} /> Send order
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function Roster() {
  const [target, setTarget] = useState(30);
  const open = FORECAST.filter((d) => !d.closed);

  const days = FORECAST.map((d) => {
    const sales = d.covers * AVG_SPEND;
    // recommended kitchen hours scale with covers (~ 9 min/cover spread across brigade)
    const recHours = d.closed ? 0 : Math.round((d.covers * 9) / 60 + 14);
    const targetLabour = sales * (target / 100);
    // build a brigade for the day
    const crew = d.closed ? 0 : d.covers > 180 ? 5 : d.covers > 110 ? 4 : 3;
    const avgRate = 34.2;
    const schedLabour = recHours * avgRate;
    const pct = sales ? (schedLabour / sales) * 100 : 0;
    return { ...d, sales, recHours, targetLabour, schedLabour, pct, crew };
  });

  const wkSales = days.reduce((s, d) => s + d.sales, 0);
  const wkLabour = days.reduce((s, d) => s + d.schedLabour, 0);
  const wkPct = (wkLabour / wkSales) * 100;

  const chartData = days.map((d) => ({ day: d.day, covers: d.covers, pct: +d.pct.toFixed(1), closed: d.closed }));

  return (
    <>
      <div className="page-head">
        <h1>Roster</h1>
        <p>Built from the 4-week sales forecast — labour scaled to covers per service</p>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "repeat(4,1fr)", marginBottom: 20 }}>
        <Tile lab="Forecast covers (wk)" big={open.reduce((s, d) => s + d.covers, 0)} accent={PALETTE.amber} />
        <Tile lab="Forecast sales (wk)" big={money0(wkSales)} accent={PALETTE.green} />
        <Tile lab="Rostered labour (wk)" big={money0(wkLabour)} accent={PALETTE.blue} />
        <Tile lab="Labour %" big={wkPct.toFixed(1) + "%"} accent={wkPct > target ? PALETTE.red : PALETTE.green}
          sub={wkPct > target ? "over target" : "within target"}
          subColor={wkPct > target ? PALETTE.redDeep : PALETTE.greenDeep} />
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14, color: "#cfd3d8" }}>
        <span style={{ fontSize: 13 }}>Labour target</span>
        <input className="slider" style={{ maxWidth: 220 }} type="range" min={24} max={38}
          value={target} onChange={(e) => setTarget(+e.target.value)} />
        <span className="mono" style={{ color: "#fff", fontWeight: 600 }}>{target}%</span>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "1fr 1.2fr", alignItems: "start" }}>
        <div className="card" style={{ padding: 16 }}>
          <div className="section-label" style={{ color: "#8a8472", marginBottom: 10 }}>Covers vs labour %</div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#8a8472" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#8a8472" }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: "rgba(0,0,0,.04)" }}
                contentStyle={{ borderRadius: 8, border: `1px solid ${PALETTE.docketLine}`, fontSize: 12 }}
                formatter={(v, n) => n === "covers" ? [v, "Covers"] : [v + "%", "Labour %"]} />
              <ReferenceLine y={0} stroke={PALETTE.docketLine} />
              <Bar dataKey="covers" radius={[4, 4, 0, 0]}>
                {chartData.map((d, idx) => (
                  <Cell key={idx} fill={d.closed ? PALETTE.docketLine : d.pct > target ? PALETTE.red : PALETTE.amber} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ fontSize: 11, color: "#8a8472", marginTop: 6 }}>
            Bars turn red when that day’s labour breaks the {target}% target.
          </div>
        </div>

        <div className="card">
          <table className="t">
            <thead>
              <tr><th>Day</th><th>Covers</th><th>Forecast sales</th><th>Brigade</th>
                <th>Kitchen hrs</th><th>Labour $</th><th>Labour %</th></tr>
            </thead>
            <tbody>
              {days.map((d) => (
                <tr className="row" key={d.day}>
                  <td style={{ fontWeight: 600 }}>{d.day}{d.closed && <span style={{ color: "#8a8472", fontWeight: 400 }}> · closed</span>}</td>
                  <td className="num">{d.closed ? "—" : d.covers}</td>
                  <td className="num">{d.closed ? "—" : money0(d.sales)}</td>
                  <td className="num">{d.closed ? "—" : d.crew + " on"}</td>
                  <td className="num">{d.closed ? "—" : d.recHours}</td>
                  <td className="num">{d.closed ? "—" : money0(d.schedLabour)}</td>
                  <td className="num" style={{ fontWeight: 600,
                    color: d.closed ? "#8a8472" : d.pct > target ? PALETTE.redDeep : PALETTE.greenDeep }}>
                    {d.closed ? "—" : d.pct.toFixed(1) + "%"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function Integrations({ toast }) {
  const [conn, setConn] = useState({ lightspeed: true, square: true, tripleseat: false, sevenrooms: false });
  const data = [
    { id: "lightspeed", name: "Lightspeed", abbr: "L", color: "#e51c44", role: "POS · inventory",
      desc: "Pulls item-level sales every 15 min, deducts stock as dishes fire, and feeds the COGS engine.",
      rows: [["Last sync", "2 min ago"], ["Sales today", "$8,420"], ["Stock deduction", "On"], ["Menu items mapped", "5 / 5"]] },
    { id: "square", name: "Square", abbr: "▢", color: "#000", role: "POS · payments",
      desc: "Card settlement and covers count, reconciled against Lightspeed tickets.",
      rows: [["Last sync", "5 min ago"], ["Covers today", "—"], ["Tips pooled", "On"]] },
    { id: "tripleseat", name: "Tripleseat", abbr: "T", color: "#f4a01b", role: "Events · catering",
      desc: "Confirmed event covers feed the roster forecast so big functions are staffed for.",
      rows: [["Access", "Partner approval needed"], ["Upcoming events", "—"]] },
    { id: "sevenrooms", name: "SevenRooms", abbr: "7", color: "#1d1d3b", role: "Reservations · CRM",
      desc: "Booking pace and guest tags sharpen the covers forecast behind the roster.",
      rows: [["Access", "Partner approval needed"], ["Tonight booked", "—"]] },
  ];

  return (
    <>
      <div className="page-head">
        <h1>Integrations</h1>
        <p>Lightspeed is the spine — sales and stock flow from it into every other screen</p>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "repeat(2,1fr)" }}>
        {data.map((d) => {
          const on = conn[d.id];
          const gated = d.id === "tripleseat" || d.id === "sevenrooms";
          return (
            <div className="intg" key={d.id} style={on ? { borderColor: PALETTE.amber } : undefined}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div className="logo" style={{ background: d.color }}>{d.abbr}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{d.name}</div>
                  <div style={{ fontSize: 12, color: "#8a8472" }}>{d.role}</div>
                </div>
                {on
                  ? <span className="badge b-ok"><Check size={11} /> Connected</span>
                  : <span className="badge b-low">{gated ? "Pending" : "Off"}</span>}
              </div>
              <div style={{ fontSize: 12.5, color: "#5f5a4d", lineHeight: 1.5 }}>{d.desc}</div>
              <div>
                {d.rows.map(([k, v]) => (
                  <div className="kv" key={k}><span>{k}</span><span className="num" style={{ fontWeight: 500 }}>{v}</span></div>
                ))}
              </div>
              {on
                ? <button className="btn btn-ghost" style={{ color: PALETTE.ink, borderColor: PALETTE.docketLine }}
                    onClick={() => setConn({ ...conn, [d.id]: false })}>
                    <RefreshCw size={13} /> Manage connection</button>
                : <button className="btn btn-amber"
                    onClick={() => {
                      if (gated) { toast(`Access request sent to ${d.name}`); }
                      else { setConn({ ...conn, [d.id]: true }); toast(`${d.name} connected`); }
                    }}>
                    {gated ? <>Request access <ArrowRight size={14} /></> : <>Connect <Plug size={14} /></>}
                  </button>}
            </div>
          );
        })}
      </div>

      <div className="card" style={{ marginTop: 20, padding: "16px 18px", background: PALETTE.steel800,
        borderColor: PALETTE.steel700, color: "#cfd3d8" }}>
        <div className="section-label" style={{ marginBottom: 8 }}><Plug size={15} color={PALETTE.amber} /> How the data flows</div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", fontSize: 12.5 }}>
          <span style={{ color: "#fff", fontWeight: 600 }}>Lightspeed / Square</span>
          <ArrowRight size={15} color={PALETTE.amber} />
          <span>sales + stock</span>
          <ArrowRight size={15} color={PALETTE.amber} />
          <span style={{ color: "#fff", fontWeight: 600 }}>COGS & Inventory</span>
          <ArrowRight size={15} color={PALETTE.amber} />
          <span>low-stock</span>
          <ArrowRight size={15} color={PALETTE.amber} />
          <span style={{ color: "#fff", fontWeight: 600 }}>Orders</span>
          <span style={{ width: 1, height: 16, background: PALETTE.steel600, margin: "0 4px" }} />
          <span style={{ color: "#fff", fontWeight: 600 }}>Tripleseat / SevenRooms</span>
          <ArrowRight size={15} color={PALETTE.amber} />
          <span>covers forecast</span>
          <ArrowRight size={15} color={PALETTE.amber} />
          <span style={{ color: "#fff", fontWeight: 600 }}>Roster</span>
        </div>
      </div>
    </>
  );
}

/* ------------------------------ shell ----------------------------- */

const NAV = [
  { id: "service", label: "Service", icon: ChefHat },
  { id: "inventory", label: "Stock", icon: Boxes },
  { id: "costing", label: "Costing", icon: Calculator },
  { id: "orders", label: "Orders", icon: ClipboardList },
  { id: "roster", label: "Roster", icon: CalendarClock },
  { id: "integrations", label: "Connect", icon: Plug },
];

export default function App() {
  const [tab, setTab] = useState("service");
  const [covers, setCovers] = useState(124);
  const [toastMsg, setToastMsg] = useState(null);

  useEffect(() => {
    const t = setInterval(() => setCovers((c) => c + (Math.random() > 0.5 ? 1 : 0)), 4000);
    return () => clearInterval(t);
  }, []);
  const toast = (m) => { setToastMsg(m); setTimeout(() => setToastMsg(null), 2600); };

  return (
    <div className="mise-root">
      <style>{CSS}</style>

      <nav className="rail">
        <div className="rail-logo"><Flame size={26} color="#fff" /></div>
        {NAV.map((n) => {
          const Icon = n.icon;
          return (
            <button key={n.id} className={`rail-btn ${tab === n.id ? "on" : ""}`} onClick={() => setTab(n.id)}>
              <Icon size={20} /><span className="lbl">{n.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="shell">
        <header className="topbar">
          <div className="venue">
            <b>Mise</b>
            <small>Brighton Dining Room · Melbourne</small>
          </div>
          <div className="live-pill">
            <span className="dot-live" />
            <div className="live-stat"><span className="v mono">{covers}</span><span className="k">covers now</span></div>
            <div className="live-stat"><span className="v mono">Fri</span><span className="k">service</span></div>
            <div className="live-stat"><span className="v mono" style={{ color: PALETTE.amber }}>Live</span><span className="k">Lightspeed</span></div>
          </div>
        </header>

        <main className="content">
          {tab === "service" && <Service covers={covers} />}
          {tab === "inventory" && <Inventory />}
          {tab === "costing" && <Costing />}
          {tab === "orders" && <Orders toast={toast} />}
          {tab === "roster" && <Roster />}
          {tab === "integrations" && <Integrations toast={toast} />}
        </main>
      </div>

      {toastMsg && <div className="toast"><Check size={16} color={PALETTE.green} /> {toastMsg}</div>}
    </div>
  );
}
