(function(){
var $ = function(id){ return document.getElementById(id); };
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); if (v===null) localStorage.removeItem(k); else localStorage.setItem(k,v); }catch(e){ return null; } }
var COPILOT="https://m365.cloud.microsoft/chat/?titleId=T_7ce09a41-97bb-7c67-d3f8-12c1f6e7a83c";
var GEMINI="https://vertexaisearch.cloud.google.com/us/home/cid/ebeafb7e-ccd4-43fc-89d3-b08fbe970a20/r/agent/10616432050490371605/session/-";

/*DATES*/

/* ---------- the 2027 template ----------
   Each field: key, group, name, [[pdf field, sub label, placeholder]], template prompt, example {pdf field: text},
   checks (labels), tip, optional, rule id, who to ask.
   A check label with no automatic test in grade() is shown as "check this one yourself". */
/*FIELDS_S*/
var REQ = S.filter(function(s){ return !s[8]; }).length;
/* From the template PDF: each field's character limit (max), roughly how many characters show (show), and its blank value (v). Regenerate with build.py when the template changes. */
var FMETA = /*FMETA*/;
function nl(t){ return String(t||"").replace(/\r\n?/g,"\n"); }
var DEFV = {}; Object.keys(FMETA).forEach(function(k){ DEFV[k] = nl(FMETA[k].v).trim(); });
/* An untouched field still holds the template's placeholder. Edited in place, keep only what was added. */
function cleanVal(name, v){
  v = nl(v).trim(); var d = DEFV[name] || name;
  if (!v || v===d || v===name) return "";
  if (d && v.indexOf(d)===0) v = v.slice(d.length).replace(/^[\s:.\-]+/,"");
  return v.trim();
}

/* ---------- grading ---------- */
function norm(t){ return nl(t).replace(/[‐-―−]/g,"-").replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[​-‍﻿]/g,""); }
var BRAND = /\bh-?e-?b\b|meal simple|central market|joe v'?s|hill country fare|mi tienda|\bheb\b/i;
var MONTH = /\b(jan(uary)?|feb(ruary)?|mar(ch)?|apr(il)?|june?|july?|aug(ust)?|sept?(ember)?|oct(ober)?|nov(ember)?|dec(ember)?|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b\.?/i;
var MAYDATE = /\b(in|by|through|thru|to|until|from|of|early|mid|late|end of)\s+may\b|\bmay\s+\d|\d\s+may\b|\bmay[\s,]+20\d\d/i;
var TIMEWORDS = /\bq[1-4]\b|\bfy\s?'?\d{2,4}\b|\bh[12]\b|\b\d+\s*(weeks?|wks?|months?|mos?|days?|years?|yrs?|semanas?|meses|años?)\b|\b(one|two|three|four|five|six|nine|twelve|eighteen)\s+(weeks?|months?|years?)\b|\b(next|this|first|last|coming)\s+(week|month|quarter|year|season)\b|\bend of (the )?(year|fiscal|quarter|season|campaign)\b|\b(spring|summer|fall|autumn|winter|holiday|back to school|thanksgiving|christmas|easter|labor day|memorial day|super bowl|fiesta|rodeo)\b|\b\d{1,2}\/\d{1,2}\b|\b\d{1,2}-\d{1,2}-\d{2,4}\b|\bweek of\b|\byear[- ]over[- ]year\b|\byoy\b|\bannual(ly)?\b|\bper year\b|\bvs\.? (last|ly|prior)\b/i;
function hasWhen(t){ return MONTH.test(t) || MAYDATE.test(t) || TIMEWORDS.test(t) || /\b20\d\d\b/.test(t) && /\b(by|in|through|for|during|fy)\b/i.test(t); }
var QTY = /[+\-]?\d+(\.\d+)?\s*(%|percent|por ciento|pts?\b|points?|puntos|bps|x\b|k\b|m\b|mm\b|million|thousand|millones|mil)\b|[+\-]?\d+(\.\d+)?%|\$\s?\d|\bfrom\s+\$?\d+(\.\d+)?%?\s+to\s+\$?\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|fifteen|twenty|twenty-five|fifty|uno|dos|tres|cinco|diez)\s+(percent|points?|por ciento|puntos)\b|\b\d{1,3}(,\d{3})+\b|\b\d+\s+(new\s+)?(buyers|households|customers|shoppers|guests|units|stores|trips|visits|orders|members|sign-?ups|downloads)\b|[+\-]\s?\d/i;
function sents(t){ return t.replace(/\s+/g," ").split(/(?<=[.!?])\s+(?=[A-Z"“¿¡])/).filter(function(s){ return s.trim().length>2; }); }
function lns(t){ return nl(t).split(/\n+/).map(function(s){ return s.replace(/^[\s\-•*·]+/,"").trim(); }).filter(Boolean); }
function wordsOf(t){ return (t.toLowerCase().match(/[a-zà-ÿ']+/g)||[]); }

/* v = {pdf field: text}. Returns {s, items:[[ok,label]]}.
   s: "" empty, "o" optional and empty, "a" a check fails, "g" passes every automatic check, "f" filled in, nothing to check automatically */
function grade(sec, v, conf){
  var key=sec[0], fs=sec[3].map(function(f){ return f[0]; });
  var vals = fs.map(function(f){ return norm(v[f]||"").trim(); });
  var all = vals.join("\n").trim();
  if (!all) return {s: sec[8] ? "o" : "", items:[]};
  var r = [], low = all.toLowerCase();
  switch(key){
    case "behavior":
      var belief = /\b(see|believe|think|feel|reframe|from .+ to |realize|know|trust|consider|view|choose|start|stop|try|rely|turn to|ver|creer|pensar|sentir|confiar)\b/i.test(all);
      var sales = /\b(sales|revenue|units|purchases?|increase|grow|lift|share|ventas)\b/i.test(all);
      r.push([belief || !sales,"A change in attitude or behavior, not a sales goal"]);
      r.push([!/\b(leverage|synerg\w*|kpis?|omnichannel|engagement|incremental|optimi[sz]e|activate|best-in-class|value proposition|drive (awareness|trial|consideration))\b/i.test(all),"Everyday language, no marketing words"]); break;
    case "background":
      r.push([sents(all).length<=2 && lns(all).length<=3 && wordsOf(all).length<=70,"One or two sentences"]); break;
    case "objectives":
      r.push([vals.every(Boolean),"Business, marketing and perception are all filled in"]);
      r.push([vals.filter(Boolean).every(function(x){ return QTY.test(x); }),"Each one has a number"]);
      r.push([vals.filter(Boolean).every(hasWhen),"Each one has a date or timeframe"]); break;
    case "target":
      r.push([/\b(care|cares|want|wants|love|loves|believe|feel|feels|worr\w*|value|values|attitude|approach|think|thinks|they're|plan|plans|busy|shop|shops|cook|cooks|habit\w*|prefer\w*|quiere|cuida|valora|piensa|siente|compra|cocina)\b/i.test(all) && wordsOf(all).length>=12,"Goes past demographics to attitudes and behaviors"]);
      r.push([!/\b(all|every)\s+(texans|shoppers|customers|households|people|guests|families)\b|\beveryone\b|\b(todos los|toda la)\b|\b[apmw]\s?18\s?\+/i.test(all),"Specific enough to picture one person"]);
      r.push([/barrier|barrera|hesitat|skeptic|unsure|worr(y|ied|ies)|\bsee (it|them|us|this|.{1,40}) as\b|feels? like|think (it|it's|they|we)|too (expensive|hard|much|complicated)|not sure|haven't tried|never tried|don't trust|no conf[ií]a|no ha probado/i.test(all),"Names the trial barrier"]);
      r.push([!( /secondary|secundario/i.test(all) && !/primary|primario/i.test(all) ),"Labels primary and secondary, if more than one"]); break;
    case "insight":
      r.push([!!(vals[0]&&vals[1]&&vals[2]),"Truth, motivation and tension are filled in"]);
      r.push([/(^|[\s"'])(i|i'm|i've|i'd|i'll|my|me|yo|mi|me|nosotros|we|our)\b/i.test(vals[0]+" "+vals[1]),"Written as the shopper: \"I...\""]);
      if (vals[2]) r.push([/\b(but|however|yet|so|except|which means|until|only|pero|sin embargo|aunque|as[ií] que)\b/i.test(vals[2]),"The tension turns on a \"but\" or \"however\""]);
      r.push([!BRAND.test(vals.slice(0,3).join(" ")),"No brand name"]); break;
    case "context":
      var n = ["awareness","consideration","conversion"].filter(function(x){ return low.indexOf(x)>=0; }).length;
      r.push([n>=2 || lns(all).length>=2,"Lists concurrent awareness, consideration and conversion messages"]);
      r.push([hasWhen(all),"Gives timing for each"]); break;
    case "benefit":
      var L = lns(all), numbered = L.filter(function(x){ return /^(\d[.)]|primary|secondary|first|second)\b/i.test(x); }).length;
      var count = numbered || L.length;
      r.push([count<=2,"No more than 2 benefits"]);
      if (count===2) r.push([numbered===2 || /^(1[.)]|primary|first)/i.test(L[0]),"If there are 2, they're in priority order"]); break;
    case "mandatories":
      var dl = norm(v["Deliverables"]||"").toLowerCase();
      var ch = ["tv","ctv","ooh","email","signage","direct mail","discover page","social","creators","radio"];
      r.push([!ch.some(function(c){ var re=new RegExp("\\b"+c+"\\b"); return re.test(low) && re.test(dl); }),"Doesn't repeat the deliverables"]); break;
    case "deliverables":
      var items = all.split(/[,;\n]+/).filter(function(x){ return x.trim().length>1; });
      r.push([!/^\s*(tbd|tba|n\/a|na|\?+|-+)\s*\.?\s*$/i.test(all) && (items.length>=2 || /\b(tv|ctv|ooh|email|signage|direct mail|discover|social|creators|radio|print|digital|video|banner|display|circular)\b/i.test(all)),"Lists every output you need"]); break;
    case "timing":
      r.push([(MONTH.test(all)&&/\d/.test(all)) || /\b\d{1,2}\/\d{1,2}\b|\b\d{1,2}-\d{1,2}-\d{2,4}\b|\bweek of\b/i.test(all),"Lists the critical milestones with dates"]); break;
    case "raci":
      r.push([!!vals[0],"Responsible is named"]);
      var parts = vals[1] ? vals[1].split(/\s*(?:,|&|\/|\band\b|\by\b)\s*/i).filter(Boolean) : [];
      var TITLE = /\b(director|manager|msm|lead|vp|head|marketing|merchandising|merch|wellness|health|brand|senior|sr|associate|team|of|the)\b/i;
      var people = parts.filter(function(p){ return !TITLE.test(p); });
      r.push([!!vals[1] && people.length<=1,"Exactly one accountable"]);
      var c = vals[2].toLowerCase();
      r.push([c.indexOf("jenny")>=0 && c.indexOf("maureen")>=0 && !/\b(not|no|haven't|hasn't|without)\b/.test(c),"Jenny and Maureen are consulted"]); break;
  }
  var auto = r.map(function(x){ return x[1]; });
  if (conf) sec[6].forEach(function(lbl){ if (auto.indexOf(lbl)<0) r.push([!!conf[sec[0]+"|"+lbl], lbl, true]); });
  if (!r.length) return {s:"f", items:[]};
  var autoFail = r.some(function(x){ return !x[0] && !x[2]; }), selfOpen = r.some(function(x){ return !x[0] && x[2]; });
  return {s: autoFail ? "a" : (selfOpen ? "p" : "g"), items:r};
}
function done(g){ return g.s==="g" || g.s==="f"; }
var C = {}; try { C = JSON.parse(store("bb5-confirm")||"{}")||{}; } catch(e){ C = {}; }
function saveC(){ store("bb5-confirm", JSON.stringify(C)); }
function gw(s){ return grade(s, D, C); }
function doneW(g){ return g.s==="g" || (g.s==="f"); }
var WHY = {
 "A change in attitude or behavior, not a sales goal":"This reads like a sales goal. Ask: what do they need to believe or do differently first?",
 "Everyday language, no marketing words":"Swap the marketing words for the words a shopper would use.",
 "One or two sentences":"The template asks for 1 to 2 sentences. Move the rest to the field it belongs in.",
 "Business, marketing and perception are all filled in":"All three levels are asked for. Perception is the one most often left out.",
 "Each one has a number":"Add how much: a percent, points, dollars or a count. A year on its own isn't a goal.",
 "Each one has a date or timeframe":"Add by when, like \"Mar to May 2027\" or \"in 12 months.\" Perception usually moves in 6 to 12 months.",
 "Goes past demographics to attitudes and behaviors":"Add how they think about life, grocery shopping and H-E-B, not just who they are.",
 "Specific enough to picture one person":"\"All Texans\" or \"everyone\" is a media buy, not a target. Describe the person you'd write to.",
 "Names the trial barrier":"Add what's stopping them today. Start a line with \"Trial barrier:\".",
 "Labels primary and secondary, if more than one":"There's a secondary target but no primary. Label both.",
 "Truth, motivation and tension are filled in":"One of the three parts is empty. Most weak insights stop at the truth.",
 "Written as the shopper: \"I...\"":"Write it in their voice: \"I...\"",
 "The tension turns on a \"but\" or \"however\"":"Without a \"but\" or \"however,\" it's a fact, not a tension.",
 "The motivation causes the tension":"Take the motivation away. If the problem goes away too, the motivation causes the tension.",
 "No brand name":"Take the brand out. The insight is about the shopper, not us.",
 "Lists concurrent awareness, consideration and conversion messages":"Ask media what else is running at each stage of the funnel.",
 "Gives timing for each":"Add when each one runs.",
 "No more than 2 benefits":"The template allows 2 at most. Pick, and move the rest to reasons to believe.",
 "If there are 2, they're in priority order":"Number them: 1 is the one that matters most.",
 "Doesn't repeat the deliverables":"A channel listed here is already in Deliverables. Take it out.",
 "Lists every output you need":"List each output, like \"TV :30, in-store signage, email.\"",
 "Lists the critical milestones with dates":"Add dates. Click Fill from my dates below the field.",
 "Responsible is named":"Name the project leader, typically the MSM.",
 "Exactly one accountable":"One person is accountable for the decision, typically the MSM director.",
 "Jenny and Maureen are consulted":"The template asks for the brief to go to Jenny and Maureen before creative is briefed."
};
var FIX = {
 behavior:"Say what the shopper should believe or do differently, in their words. Leave the sales number for Objectives.",
 background:"Cut it to 1 to 2 sentences on why H-E-B is doing this.",
 objectives:"Fill in business, marketing and perception, each with a number and a timeframe.",
 target:"Add their attitudes and behaviors and the trial barrier. Label primary and secondary.",
 insight:"Fill in truth, motivation and tension in their voice. The tension should turn on a \"but\" and come from the motivation.",
 media:"Get the media target from media. It should be a subset of the strategic target.",
 context:"List what else is running for awareness, consideration and conversion, with timing.",
 benefit:"Keep it to 1 or 2 benefits, in priority order. One is stronger.",
 deliverables:"List every output you need.",
 timing:"Add the critical milestones with dates.",
 raci:"Name a responsible, exactly one accountable, and consult Jenny and Maureen."
};
var PRIORITY = ["objectives","insight","behavior","target","benefit","raci","context","media","timing","deliverables","background","mandatories","rtb","considerations","partners"];

/* ---------- text going into the PDF ----------
   The template's fields use Helvetica, which only has Western European characters.
   Swap the common outliers for plain ones; drop the rest. */
var WINANSI_EXTRA = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ";
var SWAP = {"→":"->","←":"<-","↔":"<->","⇒":"=>","≥":">=","≤":"<=","≠":"!=","≈":"~","−":"-","‐":"-","‑":"-","‒":"-","―":"-"," ":" "," ":" "," ":" ","✓":"x","✔":"x","✕":"x","✗":"x","⅓":"1/3","⅔":"2/3","⅕":"1/5","⅛":"1/8","′":"'","″":"\"","…":"...","\t":" "};
function forPDF(t){
  var changed = false, out = "";
  nl(t).replace(/[​-‍﻿]/g,function(){ changed=true; return ""; }).split("").forEach(function(ch){
    var c = ch.charCodeAt(0);
    if (SWAP[ch]!==undefined && ch!=="…"){ out += SWAP[ch]; changed = true; return; }
    if (ch==="\n" || (c>=32 && c<=126) || (c>=160 && c<=255) || WINANSI_EXTRA.indexOf(ch)>=0){ out += ch; return; }
    if (c>=0xD800 && c<=0xDFFF){ changed = true; return; }
    changed = true;
  });
  return {text:out, changed:changed};
}

/* ---------- draft state: keyed by PDF field name ---------- */
var D = {}; try { D = JSON.parse(store("bb5-draft") || store("bb4-draft") || "{}")||{}; } catch(e){ D = {}; }
try { var pp = JSON.parse(store("bb5-project") || store("bb4-project") || "null"); if (pp) P = pp; } catch(e){}
store("bb4-paste", null);
function saveD(){ store("bb5-draft", JSON.stringify(D)); }
function saveP(){ store("bb5-project", JSON.stringify(P)); }
var cur = +(store("bb5-cur") || -1); if (isNaN(cur) || (cur>=S.length && cur!==99) || cur<-1) cur=-1;
function hasDraft(){ return Object.keys(D).some(function(k){ return (D[k]||"").trim(); }) || !!P.name; }
function mdy(d){ function z(n){ return (n<10?"0":"")+n; } return z(d.getMonth()+1)+"-"+z(d.getDate())+"-"+String(d.getFullYear()).slice(2); }
function iso(d){ function z(n){ return (n<10?"0":"")+n; } return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate()); }
function fromMDY(t){ var m = String(t||"").match(/(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})/); if (!m) return ""; var y=+m[3]; if (y<100) y+=2000; var d=new Date(y,+m[1]-1,+m[2]); return isNaN(d)?"":iso(d); }
function dueDate(){ var r = calc(); return r ? r.rows.filter(function(x){return x[0]==="Brief due, noon";})[0][1] : null; }
function nextFriday(){ var t=today(); return add(t,(5-t.getDay()+7)%7); }
function hdrVals(){
  var due = dueDate(), bd = P.bdate ? parse(P.bdate) : (due ? (due<today()? nextFriday() : due) : null);
  var live = parse(P.live), end = parse(P.end);
  return {"Brief Topic":P.name||"","Brief Date":bd?mdy(bd):"","Campaign Date":live?mdy(live)+(end?" - "+mdy(end):""):""};
}
function story(v){
  var t=norm(v["Strategic Target(s)"]||"").trim(), get=null;
  if (t){ get = sents(lns(t)[0].replace(/^primary\s*:\s*/i,""))[0]||null; if (get) get=get.replace(/\.$/,""); }
  var to=norm(v["Desired Consumer Objective"]||"").trim().replace(/\.$/,"")||null;
  var by=(lns(norm(v["Benefit"]||""))[0]||"").replace(/^\s*(1[.)]|primary:?)\s*/i,"").replace(/\.$/,"")||null;
  return {get:get,to:to,by:by};
}
function storyHTML(st){
  function l(lab,x){ return '<div><b>'+lab+'</b><span>'+(x?esc(x):'<span class="gap">can\'t tell yet</span>')+'</span></div>'; }
  return '<div class="gtb">'+l("Get",st.get)+l("To",st.to)+l("By",st.by)+'</div>';
}
var STLABEL = {g:"Passes the checks", a:"Needs work", f:"Filled in", p:"Your check", "":"Empty", o:"Optional, empty"};
function dot(st, extra){ return '<span class="sd '+(st?"s-"+st:"")+(extra?" "+extra:"")+'"><span class="vh">'+STLABEL[st||""]+'</span></span>'; }

/* ---------- side ---------- */
var mqPhone = window.matchMedia("(max-width:760px)");
function drawSide(){
  var g="", r = calc(), late = r && r.flags.some(function(f){ return /passed|was due/.test(f); });
  var h='<div class="proj">'+(P.name?esc(P.name):'<button class="link" type="button" data-name="1">Name this brief</button>')+'</div>';
  h += '<button data-i="-1" class="'+(cur===-1?"on":"")+'"'+(cur===-1?' aria-current="step"':'')+'><span>Brief and dates</span>'+(late?'<span class="sd late"><span class="vh">Late</span></span>':dot(P.name&&P.live?"g":""))+'</button>';
  S.forEach(function(s,i){
    if (s[1]!==g){ g=s[1]; h+='<div class="gl">'+esc(g)+'</div>'; }
    var st = gw(s).s;
    h += '<button data-i="'+i+'" class="'+(i===cur?"on":"")+'"'+(i===cur?' aria-current="step"':'')+'><span>'+esc(s[2])+'</span>'+dot(st)+'</button>';
  });
  h += '<div class="gl">Finish</div><button data-i="99" class="'+(cur===99?"on":"")+'"'+(cur===99?' aria-current="step"':'')+'><span>Finish and download</span></button>';
  h += '<div class="legend"><span>'+dot("g")+'Passes</span><span>'+dot("f")+'Filled in</span><span>'+dot("a")+'Needs work</span><span>'+dot("")+'Empty</span><span>'+dot("o")+'Optional, empty</span></div>';
  $("side").innerHTML = h;
  var n = S.filter(function(s){ return !s[8] && done(gw(s)); }).length;
  $("progn").textContent = n; $("progt").textContent = REQ; $("progbar").style.width = (n/REQ*100)+"%";
  var on = $("side").querySelector(".on"); if (on && window.matchMedia("(max-width:1100px)").matches) on.scrollIntoView({block:"nearest",inline:"center"});
}
$("side").addEventListener("click", function(e){ if (e.target.closest("[data-name]")){ focusSec(-1,false); var t=$("pname"); t.scrollIntoView({block:"center"}); t.focus(); return; } var b=e.target.closest("[data-i]"); if(b) focusSec(+b.dataset.i, true); });

/* ---------- document ---------- */
function autosize(t){ t.style.height="auto"; t.style.height=(t.scrollHeight+2)+"px"; }
function field(f, tag){
  var m = FMETA[f[0]]||{}, val = D[f[0]]||"";
  return '<textarea rows="1" class="'+(tag||"")+'" id="f-'+esc(f[0])+'" data-f="'+esc(f[0])+'"'+(m.max?' maxlength="'+m.max+'"':'')+' placeholder="'+esc(f[2])+'">'+esc(val)+'</textarea><div class="cnt" id="c-'+esc(f[0])+'" aria-live="polite"></div>';
}
function drawDoc(){
  if ($("coach").parentNode!==$("wgrid")) $("wgrid").appendChild($("coach"));
  var wt = WT.map(function(w){ return '<option value="'+w[0]+'"'+((P.wt||"standard")===w[0]?" selected":"")+'>'+w[1]+', '+w[2]+' wks</option>'; }).join("");
  var h = '<p class="eyebrow">Communications creative brief · 2027</p><label class="titlelab" for="pname">Brief topic</label><input class="title" id="pname" placeholder="Name this brief" value="'+esc(P.name||"")+'" maxlength="60"><span class="helptxt">This goes on the PDF and names the file. Keep it short, like "Meal Simple spring".</span>';
  h += '<p class="intro">Start with Brief and dates, then fill each field. The coach '+(mqPhone.matches?'under each field':'on the right')+' checks it as you type.</p>';
  h += '<div class="sec" data-sec="-1" style="margin-top:10px"><div class="lab"><span>Brief and dates</span><button class="link" id="importpdf" type="button">Load a filled brief PDF</button><input type="file" id="importin" accept="application/pdf,.pdf" hidden></div><div class="setup">'+
    '<label>Work type<select id="wt">'+wt+'</select></label>'+
    '<label>Shoot<select id="shoot"><option value="yes"'+(P.shoot!=="none"?" selected":"")+'>New photo or video</option><option value="none"'+(P.shoot==="none"?" selected":"")+'>No new shoot</option></select></label>'+
    '<label>Briefing date (optional)<input type="date" id="bdate" value="'+esc(P.bdate||"")+'"><span class="helptxt">Blank uses the Friday it\'s due.</span></label>'+
    '<label>Campaign starts (live)<input type="date" id="live" value="'+esc(P.live||"")+'"></label>'+
    '<label>Campaign ends<input type="date" id="end" value="'+esc(P.end||"")+'"></label></div>'+
    '<div class="chiplab">Includes any of these? They need more lead time.</div><div class="chips">'+CH.map(function(c){ return '<label><input type="checkbox" class="chx" value="'+c[0]+'"'+((P.ch||[]).indexOf(c[0])>=0?" checked":"")+'> '+c[1]+', '+c[2]+' wks</label>'; }).join("")+'</div><div class="dline" id="dline"></div><div class="msg" id="impmsg" role="status"></div></div>';
  var g = "";
  S.forEach(function(s,i){
    if (s[1]!==g){ g=s[1]; h += '<div class="grpH"><b>'+esc(g)+'</b><span>'+({WHY:"why we're doing this",WHO:"who it's for",WHAT:"the messaging strategy",HOW:"what it takes"})[g]+'</span></div>'; }
    h += '<div class="sec" data-sec="'+i+'" id="sec-'+s[0]+'"><div class="lab"><span>'+esc(s[2])+(s[8]?'<span class="opt">optional</span>':'')+'</span><span class="st" id="st-'+s[0]+'" role="status"></span></div>';
    if (s[3].length>1) h += '<div class="subs">'+s[3].map(function(f){ return '<label for="f-'+esc(f[0])+'">'+esc(f[1])+'</label><div>'+field(f,"ln")+'</div>'; }).join("")+'</div>';
    else h += field(s[3][0]).replace('<textarea ','<textarea aria-label="'+esc(s[2])+'" ');
    if (s[0]==="timing") h += '<button class="link" id="filltiming" type="button">Fill from my dates</button>';
    h += '</div>';
  });
  h += '<div class="story sec" data-sec="99" id="sec-story"><p class="eyebrow">Finish: does it tell a concise story?</p><p style="margin:0 0 10px;font-size:14px;color:var(--sub)">Get is your strategic target, To is your desired consumer behavior, By is your benefit. If the three don\'t read as one idea, fix the weakest one.</p><div id="storybox"></div>'+
    '<div class="acts" style="margin-top:16px"><button class="btn primary" id="dlpdf" type="button">Download the filled brief</button><button class="btn out" id="copydraft" type="button">Copy as text</button><input type="file" id="tplin" accept="application/pdf,.pdf" hidden></div><p class="msg" id="dtoast" role="status"></p>'+
    '<p class="note">The download is the 2027 template with your text in its fields. Add attachments before you send. <button class="link" id="cleardraft" type="button">Start a new brief</button></p></div>';
  $("doc").innerHTML = h;
  [].forEach.call($("doc").querySelectorAll("textarea"), function(t){ autosize(t); counter(t); });
  drawDates(); refreshStatus();
}
function counter(t){
  var m = FMETA[t.dataset.f], el = $("c-"+t.dataset.f); if (!m || !el) return;
  var n = t.value.length, show = m.show;
  if (m.max && n >= m.max) { el.className="cnt show over"; el.textContent = "That's the template's limit: "+m.max+" characters."; }
  else if (show && n > show) { el.className="cnt show over"; el.textContent = n+" characters. About "+show+" show in the PDF's box; the rest gets cut off when printed. Shorten it, or ask for the template field to be enlarged."; }
  else if (show && n > show*0.8) { el.className="cnt show"; el.textContent = n+" of about "+show+" characters that fit in the PDF."; }
  else { el.className="cnt"; el.textContent=""; }
}
function drawDates(){
  var r = calc(), t = today(), el = $("dline");
  if (!r){ el.innerHTML = '<p class="dnote">Pick the campaign start date to get your dates.</p>'; return; }
  var want = [["Brief due, noon","Brief due"],["Kickoff","Kickoff"],["Shoot, week of","Shoot week"],["Live","Live"]];
  var tiles = want.map(function(w){ var row = r.rows.filter(function(x){ return x[0]===w[0]; })[0]; if (!row) return ""; var late = row[1]<t && w[0]!=="Live";
    return '<div class="dtile'+(late?" late":"")+'"><span>'+w[1]+'</span><b>'+DW[row[1].getDay()]+' '+MO[row[1].getMonth()]+' '+row[1].getDate()+'</b>'+(late?'<i>passed</i>':'')+'</div>'; }).join("");
  el.innerHTML = '<p class="dnote">'+r.need+' weeks from kickoff to live, set by the '+esc(r.by)+'. All dates are in the coach.</p><div class="dtiles">'+tiles+'</div>';
}
function statusText(gr){
  if (gr.s==="g") return "Passes the checks";
  if (gr.s==="f") return "Filled in";
  if (gr.s==="p") return "Tick the last check in the coach";
  var pass = gr.items.filter(function(x){return x[0];}).length;
  return "Needs work: "+pass+" of "+gr.items.length+" checks pass";
}
function refreshStatus(){
  S.forEach(function(s){
    var gr = gw(s), el = $("st-"+s[0]), sec = $("sec-"+s[0]); if (!el) return;
    sec.classList.toggle("st-a", gr.s==="a"); sec.classList.toggle("st-g", gr.s==="g"||gr.s==="f"); sec.classList.toggle("st-p", gr.s==="p");
    if (!gr.s || gr.s==="o"){ el.className="st"; el.textContent=""; return; }
    el.className = "st st-txt-"+gr.s; el.textContent = statusText(gr);
  });
  var sb = $("storybox"); if (sb) sb.innerHTML = storyHTML(story(D));
  drawSide();
}
function placeCoach(){
  var c = $("coach");
  if (mqPhone.matches){
    var sec = $("doc").querySelector('[data-sec="'+cur+'"]');
    if (sec && c.previousElementSibling!==sec) sec.after(c);
  } else if (c.parentNode!==$("wgrid")) $("wgrid").appendChild(c);
}
function focusSec(i, scroll){
  cur = i; store("bb5-cur", i);
  [].forEach.call($("doc").querySelectorAll(".sec"), function(s){ s.classList.toggle("on", +s.dataset.sec===i && i!==99); });
  var sec = $("doc").querySelector('[data-sec="'+i+'"]');
  drawSide(); drawCoach(); placeCoach();
  if (scroll && sec){ sec.scrollIntoView({behavior:"smooth",block:mqPhone.matches?"start":"center"}); var inp = sec.querySelector("textarea,input,select"); if (inp && i!==-1) setTimeout(function(){ inp.focus({preventScroll:true}); },320); }
}
mqPhone.addEventListener && mqPhone.addEventListener("change", function(){ placeCoach(); });
$("doc").addEventListener("focusin", function(e){ var s = e.target.closest(".sec"); if (s && +s.dataset.sec!==cur) focusSec(+s.dataset.sec,false); });
function arm(btn, text){ if (btn.dataset.armed) return true; btn.dataset.orig = btn.textContent; btn.dataset.armed = 1; btn.textContent = text; btn.classList.add("armed"); setTimeout(function(){ if (btn.isConnected && btn.dataset.armed){ btn.textContent = btn.dataset.orig; delete btn.dataset.armed; btn.classList.remove("armed"); } }, 6000); return false; }
$("doc").addEventListener("click", function(e){
  var t = e.target, s = t.closest(".sec");
  if (s && !t.closest("button") && +s.dataset.sec!==cur) focusSec(+s.dataset.sec,false);
  if (t.id==="filltiming"){ var r = calc(); if (!r){ focusSec(-1,true); return; } settle(); pushHist(); D["Timeline Milestones"] = r.rows.map(function(x){ return x[0]+": "+mdy(x[1]); }).join("\n"); saveD(); commit(); drawDoc(); focusSec(cur,false); flash("Dates added. "+MODK+"+Z to undo."); }
  if (t.id==="copydraft") copy(draftText(), "dtoast");
  if (t.id==="dlpdf") downloadPDF();
  if (t.id==="importpdf"){ if (!hasDraft() || arm(t,"This replaces your draft. Click again.")) $("importin").click(); }
  if (t.id==="cleardraft"){ if (arm(t,"This clears your draft. Download it first if you need it. Click again.")){ settle(); pushHist(); D={}; P={}; C={}; saveD(); saveP(); saveC(); cur=-1; commit(); drawDoc(); focusSec(-1,true); flash("Cleared. "+MODK+"+Z to bring it back."); } }
});
$("doc").addEventListener("change", function(e){
  if (e.target.id==="importin" && e.target.files[0]){ var f=e.target.files[0]; e.target.value=""; readPDF(f).then(function(v){ loadIntoDraft(v); $("impmsg").textContent = "Loaded "+f.name+"."; }, function(err){ $("impmsg").textContent = pdfMsg(err); }); }
  if (e.target.id==="tplin" && e.target.files[0]) e.target.files[0].arrayBuffer().then(fillAndSave);
  if (["wt","live","end","bdate","shoot"].indexOf(e.target.id)>=0 || e.target.classList.contains("chx")) readSetup();
});
$("doc").addEventListener("input", function(e){
  var t = e.target;
  if (t.id==="pname"){ typed(); P.name=t.value; saveP(); drawSide(); return; }
  if (t.dataset.f){ typed(); D[t.dataset.f]=t.value; autosize(t); counter(t); saveD(); refreshStatus(); drawCoach(); }
});
function readSetup(){
  settle(); pushHist();
  P.wt=$("wt").value; P.live=$("live").value; P.end=$("end").value; P.bdate=$("bdate").value; P.shoot=$("shoot").value;
  P.ch=[].filter.call($("doc").querySelectorAll(".chx"),function(x){return x.checked;}).map(function(x){return x.value;});
  saveP(); commit(); drawDates(); drawSide(); drawCoach();
}
/* plain-text version; Check reads it back with the same headings */
function draftText(){
  var hv = hdrVals(), out = ["BRIEF TOPIC: "+hv["Brief Topic"], "BRIEFING DATE: "+hv["Brief Date"], "CAMPAIGN DATES: "+hv["Campaign Date"]];
  S.forEach(function(s){
    if (s[3].length>1) s[3].forEach(function(f){ out.push(f[0].toUpperCase()+"\n"+(D[f[0]]||"").trim()); });
    else out.push(s[2].toUpperCase()+"\n"+(D[s[3][0][0]]||"").trim());
  });
  return out.join("\n\n");
}

/* ---------- PDF in and out (pdf-lib, all in the browser) ---------- */
var KNOWN = Object.keys(FMETA);
function readPDF(file){
  return file.arrayBuffer().then(function(buf){ return PDFLib.PDFDocument.load(buf,{ignoreEncryption:true}); }).then(function(doc){
    var form = doc.getForm(), fields = form.getFields(), v = {}, n = 0, known = 0;
    if (!fields.length) throw new Error("noform");
    fields.forEach(function(f){ if (!f.getText) return; var name=f.getName(); if (KNOWN.indexOf(name)>=0) known++; var t = cleanVal(name, f.getText()||""); if (t){ v[name]=t; n++; } });
    if (known < KNOWN.length/2) { var e = new Error("template"); e.found = fields.length; throw e; }
    v.__n = n; return v;
  });
}
function pdfMsg(e){
  if (e && e.message==="noform") return "That PDF has no fillable fields. It was probably printed or flattened. Paste the text instead.";
  if (e && e.message==="template") return "That PDF isn't the 2027 brief template (it has "+e.found+" fields, and they don't match). Use the 2027 template, or paste the text instead.";
  return "Couldn't read that PDF. Paste the text instead.";
}
function loadIntoDraft(v){
  settle(); pushHist(); C = {}; saveC();
  D = {};
  S.forEach(function(s){ s[3].forEach(function(f){ if (v[f[0]]) D[f[0]] = v[f[0]]; }); });
  var cd = String(v["Campaign Date"]||"").split(/\s+-\s+|\s+to\s+/);
  P = {name: v["Brief Topic"]||"", bdate: fromMDY(v["Brief Date"]), live: fromMDY(cd[0]), end: fromMDY(cd[1]), wt:"standard", shoot:"yes", ch:[]};
  saveD(); saveP(); show("write"); cur=-1; commit(); drawDoc(); focusSec(-1,false); flash("Brief loaded. "+MODK+"+Z to go back to your draft.");
}
function safeName(t){ return (t||"Brief").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^\w\- ]+/g,"").trim().replace(/\s+/g,"_") || "Brief"; }
function fillAndSave(buf){
  var msg = $("dtoast"); msg.textContent = "Building the PDF...";
  return PDFLib.PDFDocument.load(buf).then(function(doc){
    var form = doc.getForm(), hv = hdrVals(), failed = [], swapped = false;
    function put(name, val, label){
      var fp = forPDF(val||""); if (fp.changed) swapped = true;
      try { form.getTextField(name).setText(fp.text.trim() ? fp.text : ""); } catch(e){ if ((val||"").trim()) failed.push(label||name); try { form.getTextField(name).setText(""); } catch(e2){} }
    }
    put("Brief Topic", hv["Brief Topic"], "Brief topic"); put("Brief Date", hv["Brief Date"], "Briefing date"); put("Campaign Date", hv["Campaign Date"], "Campaign dates");
    S.forEach(function(s){ s[3].forEach(function(f){ put(f[0], D[f[0]]||"", s[3].length>1 ? s[2]+" ("+f[1].toLowerCase()+")" : s[2]); }); });
    return doc.save().then(function(bytes){ return {bytes:bytes, failed:failed, swapped:swapped}; });
  }).then(function(res){
    var name = "HEB_MKTG_Brief_2027_"+safeName(P.name)+".pdf", note = "";
    if (res.failed.length) note += " These didn't fit and were left blank: "+res.failed.join(", ")+".";
    if (res.swapped) note += " A few special characters were swapped for plain ones.";
    function plain(){ var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([res.bytes],{type:"application/pdf"})); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },1500); msg.textContent = "Downloaded."+note; }
    if (DL) return DL.save({filename:name, data:new Blob([res.bytes])}).then(function(){ msg.textContent = "Saved."+note; }, function(e){ msg.textContent = e && e.code==="declined" ? "Not saved." : "Couldn't save it here. Open the page in a browser."; });
    plain();
  }).catch(function(e){ msg.textContent = "Couldn't build the PDF: "+(e && e.message ? e.message : "unknown error")+". Use Copy as text instead."; });
}
var DL = null; if (window.claude && window.claude.use) window.claude.use("downloads").then(function(d){ DL = d; }, function(){});
function downloadPDF(){
  fetch("template-2027.pdf").then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); }).then(fillAndSave, function(){
    $("dtoast").textContent = "Choose the blank 2027 template to fill."; $("tplin").click();
  });
}


/* ---------- undo / redo (Cmd+Z, Ctrl+Z; add Shift to redo) ----------
   Typing is grouped into bursts; bigger actions (copy an example, fill dates, load a PDF, start over) are one step each. */
var HIST=[], FUT=[], LAST=null, typing=null;
function snap(){ return JSON.stringify({D:D,P:P,C:C,cur:cur}); }
function commit(){ LAST = snap(); }
function pushHist(){ if (LAST===null) commit(); if (HIST[HIST.length-1]!==LAST) HIST.push(LAST); if (HIST.length>200) HIST.shift(); FUT=[]; updUndo(); }
function settle(){ if (typing){ clearTimeout(typing); typing=null; commit(); } }
function typed(){ if (!typing) pushHist(); else clearTimeout(typing); typing = setTimeout(function(){ typing=null; commit(); }, 700); }
function applySnap(str, msg){
  var o = JSON.parse(str), fid = document.activeElement && document.activeElement.id;
  D=o.D||{}; P=o.P||{}; C=o.C||{}; saveD(); saveP(); saveC(); LAST = str;
  drawDoc(); focusSec(cur, false);
  var el = fid && $(fid); if (el && el.focus){ el.focus({preventScroll:true}); if (el.setSelectionRange && el.value!=null){ var n=el.value.length; el.setSelectionRange(n,n); } }
  flash(msg); updUndo();
}
function undo(){ settle(); if (!HIST.length){ flash("Nothing to undo."); return; } FUT.push(snap()); applySnap(HIST.pop(), "Undone. "+MODK+"+Shift+Z to redo."); }
function redo(){ settle(); if (!FUT.length){ flash("Nothing to redo."); return; } HIST.push(snap()); applySnap(FUT.pop(), "Redone."); }
var MODK = /Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent) ? "Cmd" : "Ctrl";
function updUndo(){ var b=$("undobtn"); if (b){ b.hidden = !HIST.length; b.title = MODK+"+Z"; } }
var flashT=null;
function flash(m){ var f=$("flash"); if (!f) return; f.textContent=m; f.classList.add("on"); clearTimeout(flashT); flashT=setTimeout(function(){ f.classList.remove("on"); }, 2600); }
document.addEventListener("keydown", function(e){
  if (!(e.metaKey||e.ctrlKey) || document.body.dataset.view!=="write") return;
  var k = (e.key||"").toLowerCase(), t = e.target;
  if (t && (t.id==="rq"||t.id==="paste")) return;
  if (k==="z"){ e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
  else if (k==="y" && !e.metaKey){ e.preventDefault(); redo(); }
});

/* ---------- coach ---------- */
function coachLinks(){ return '<div class="acts"><button class="btn out" data-ai="copilot" type="button">Copy brief and open Copilot</button><button class="btn out" data-ai="gemini" type="button">Copy brief and open Gemini</button></div><p class="msg" id="aitoast" role="status"></p>'; }
function nextBtn(){ var n = cur===-1 ? 0 : cur+1; if (cur===99) return ""; var label = n>=S.length ? "Finish and download" : S[n][2]; return '<button class="btn out next" data-next="'+(n>=S.length?99:n)+'" type="button">Next: '+esc(label)+'</button>'; }
function drawCoach(){
  var c = $("coach"), h;
  if (cur===-1){
    var r = calc(), t = today();
    h = '<div class="card"><p class="eyebrow">Your dates</p>';
    if (!r) h += '<p class="q">Pick the work type and campaign start date. You\'ll get the brief due date, kickoff and studio dates. Then click Fill from my dates in Timing to add them.</p>';
    else {
      h += '<p class="q">This job needs <b>'+r.need+' weeks</b> from kickoff to live, set by the '+esc(r.by)+'.</p><ul class="dates">'+r.rows.map(function(x){ var late=x[1]<t&&x[0]!=="Live"; return '<li><span>'+esc(x[0])+'</span><span class="'+(late?"late":"")+'">'+fmt(x[1])+'</span></li>'; }).join("")+'</ul>'+r.flags.map(function(f){ return '<p class="flag">'+esc(f)+'</p>'; }).join("");
      var due = dueDate(); if (due < today()){ var nf = nextFriday(), earliest = add(add(nf,6), 7*r.need); h += '<p class="flag">If you send the brief this Friday, '+MO[nf.getMonth()]+' '+nf.getDate()+', the earliest live date for this work type is '+fmt(earliest)+'.</p>'; }
    }
    h += nextBtn()+'</div>';
    var ppl = [["Creative strategist","Before you write the desired behavior and insight."],["PM team","Tell them the work type"+(r?" ("+r.w[1]+")":"")+"."],["Media team","Media targets and media context."]];
    if (P.shoot!=="none" && !(r && !r.w[4])) ppl.push(["Studio lead","Ask for a hold now. Get on the studio calendar 8 to 10 weeks before the shoot."]);
    ppl.push(["Legal, merchants, regions","Mandatories, before Friday."]);
    h += '<div class="card"><p class="eyebrow">Bring in now</p><ul class="people">'+ppl.map(function(p){ return '<li><b>'+esc(p[0])+'</b>'+esc(p[1])+'</li>'; }).join("")+'</ul></div>';
    c.innerHTML = h; return;
  }
  if (cur===99){
    var n = S.filter(function(s){ return !s[8] && done(gw(s)); }).length, sent = P.sent||{};
    var items = [["story","The Get / To / By reads as one idea"],["attach","Attachments added: product list, channel or funnel guidance"],["lead","Sent to Jenny and Maureen before creative is briefed"]];
    c.innerHTML = '<div class="card"><p class="eyebrow">Before you send</p><p class="q">'+n+' of '+REQ+' required fields done.</p>'+items.map(function(it){ return '<label class="ckbox"><input type="checkbox" data-sent="'+it[0]+'"'+(sent[it[0]]?" checked":"")+'><span>'+esc(it[1])+'</span></label>'; }).join("")+'</div><div class="card"><p class="eyebrow">Brief Coach</p><p class="small">An AI check in Copilot or Gemini. It reads the brief against the training and gives you the three fixes that matter most.</p>'+coachLinks()+'</div>';
    return;
  }
  var s = S[cur], gr = gw(s), filled = gr.s && gr.s!=="o";
  h = '<div class="card"><p class="eyebrow">'+esc(s[2])+(s[8]?' · optional':'')+'</p><p class="q">'+esc(s[4])+'</p><ul class="ck">';
  s[6].forEach(function(lbl){
    var it = gr.items.filter(function(x){ return x[1]===lbl; })[0];
    var self = it ? it[2] : (s[6].indexOf(lbl)>=0 && !gr.items.some(function(x){ return x[1]===lbl; }));
    if (self || (it && it[2])){
      var key = s[0]+"|"+lbl, on = !!C[key];
      h += '<li class="selfck"><label class="ckbox"><input type="checkbox" data-conf="'+esc(key)+'"'+(on?" checked":"")+(filled?"":" disabled")+'><span><b>'+esc(lbl)+'</b><span class="why">'+(WHY[lbl]?esc(WHY[lbl])+' ':'')+'Only you can judge this one. Tick it when it\'s true.</span></span></label></li>';
    }
    else if (!filled || !it) h += '<li><span class="ic o" aria-hidden="true"></span><span>'+esc(lbl)+'</span></li>';
    else if (it[0]) h += '<li><span class="ic y" aria-hidden="true">&#10003;</span><span><span class="vh">Passes: </span>'+esc(lbl)+'</span></li>';
    else h += '<li><span class="ic n" aria-hidden="true">!</span><span><b><span class="vh">Needs work: </span>'+esc(lbl)+'</b><span class="why">'+esc(WHY[lbl]||"")+'</span></span></li>';
  });
  h += '</ul>'+(s[7]?'<div class="tipbox"><b>Tip:</b> '+esc(s[7])+'</div>':'')+nextBtn()+'</div>';
  if (s[5]){
    var ex = s[3].length>1 ? s[3].map(function(f){ return s[5][f[0]] ? '<span class="part">'+esc(f[1])+'</span>'+esc(s[5][f[0]]) : ""; }).join("") : esc(s[5][s[3][0][0]]);
    h += '<div class="card"><p class="eyebrow">What strong looks like</p><p class="quote">'+ex+'</p>';
    if (s[0]==="insight") h += '<p class="small">The motivation (a real dinner) causes the problem (5 o\'clock). The dog bed and Jim Beam examples in Reference work the same way.</p>';
    h += '<div class="acts"><button class="btn out" id="usestart" type="button">Copy example into this field</button>'+(s[9]?'<button class="link" data-rule="'+s[9]+'" type="button">Read the rule</button>':'')+'</div></div>';
  }
  if (s[10]) h += '<div class="card"><p class="eyebrow">Who to ask</p><p class="small" style="margin:0;color:var(--ink)">'+esc(s[10])+'</p></div>';
  c.innerHTML = h;
  var u = $("usestart"); if (u) u.addEventListener("click", function(){
    var has = s[3].some(function(f){ return (D[f[0]]||"").trim(); });
    if (has && !arm(u, "This replaces what you wrote. Click again.")) return;
    settle(); pushHist(); s[3].forEach(function(f){ if (s[5][f[0]]) D[f[0]] = s[5][f[0]]; }); saveD(); commit(); drawDoc(); focusSec(cur,true); flash("Example copied in. "+MODK+"+Z to undo.");
  });
}
$("coach").addEventListener("click", function(e){
  var r = e.target.closest("[data-rule]"); if (r){ toggleRule(r, r.closest(".card")); return; }
  var nx = e.target.closest("[data-next]"); if (nx) focusSec(+nx.dataset.next, true);
  var ai = e.target.closest("[data-ai]"); if (ai){ copy(coachPrompt(draftText()), "aitoast"); window.open(ai.dataset.ai==="gemini"?GEMINI:COPILOT, "_blank", "noopener"); }
});
$("coach").addEventListener("change", function(e){ var cf = e.target.dataset.conf; if (cf){ pushHist(); C[cf] = e.target.checked; saveC(); commit(); refreshStatus(); return; } var k = e.target.dataset.sent; if (k){ P.sent = P.sent||{}; P.sent[k] = e.target.checked; saveP(); } });
function coachPrompt(text){ return "Check this brief against the LPA brief rules and the 2027 template. Give me the three fixes that matter most. Don't rewrite it.\n\n"+text; }

/* ---------- check ---------- */
var ALIAS = [["brief topic","Brief Topic"],["brief","Brief Topic"],["briefing date","Brief Date"],["campaign dates","Campaign Date"],["campaign date","Campaign Date"],["desired consumer behavior","Desired Consumer Objective"],["desired consumer objective","Desired Consumer Objective"],["desired behavior","Desired Consumer Objective"],["background","Background"],["business objectives","Business Objectives"],["business objective","Business Objectives"],["business","Business Objectives"],["marketing objectives","Marketing Objectives"],["marketing objective","Marketing Objectives"],["marketing","Marketing Objectives"],["brand perception objectives","Brand Perception Objectives"],["perception objectives","Brand Perception Objectives"],["brand perception","Brand Perception Objectives"],["strategic target(s)","Strategic Target(s)"],["strategic targets","Strategic Target(s)"],["strategic target","Strategic Target(s)"],["target","Strategic Target(s)"],["truth","Truth"],["motivation","Motivation"],["tension","Tension"],["pithy articulation","Pithy Articulation"],["pithy line","Pithy Articulation"],["media target(s)","Media Targets"],["media targets","Media Targets"],["media target","Media Targets"],["media context","Awareness, Consideration, & Conversion"],["awareness, consideration, & conversion","Awareness, Consideration, & Conversion"],["benefit","Benefit"],["benefits","Benefit"],["reason(s)-to-believe","RTB"],["reasons to believe","RTB"],["reason to believe","RTB"],["reasons-to-believe","RTB"],["rtb","RTB"],["rtbs","RTB"],["executional mandatories","Executional Mandatories"],["mandatories","Executional Mandatories"],["executional considerations","Executional Considerations"],["considerations","Executional Considerations"],["deliverables","Deliverables"],["timing","Timeline Milestones"],["timeline milestones","Timeline Milestones"],["timeline","Timeline Milestones"],["responsible","Responsible"],["accountable","Accountable"],["consulted","Consulted"],["informed","Informed"],["external partners","Partners"],["partners","Partners"],["insight",null],["objectives",null],["raci",null],["why",null],["who",null],["what",null],["how",null]];
ALIAS.sort(function(a,b){ return b[0].length-a[0].length; });
function splitBrief(text){
  var out = {}, ck = null, found = 0;
  nl(text).split("\n").forEach(function(line){
    var clean = line.replace(/^[\s#*_\d.)\-•]+/,"").replace(/[*_]+/g,"").trim(), lc = clean.toLowerCase().replace(/\s+/g," "), hit, rest = "", matched=false;
    for (var i=0;i<ALIAS.length;i++){ var a = ALIAS[i][0];
      if (lc===a || lc===a+":" || lc.indexOf(a+":")===0){ hit = ALIAS[i][1]; rest = clean.slice(a.length).replace(/^\s*:?\s*/,""); matched=true; break; } }
    if (matched){ if (hit===null){ ck=null; return; } if (!(hit in out)){ ck = hit; out[hit] = rest ? rest+"\n" : ""; if (!/^Brief |^Campaign /.test(hit)) found++; return; } }
    if (ck) out[ck] += line+"\n";
  });
  Object.keys(out).forEach(function(k){ out[k]=out[k].replace(/\[(not filled in|optional|topic|date|dates)\]/gi,"").trim(); });
  out.__n = found; return out;
}
function ring(n,tot){
  var r=34, c=2*Math.PI*r, p=tot?n/tot:0, col = p>=1?"#1F7A45":"#94590A";
  return '<svg class="ring" viewBox="0 0 80 80" role="img" aria-label="'+n+' of '+tot+' done"><circle cx="40" cy="40" r="'+r+'" fill="none" stroke="#E8E4DD" stroke-width="7"/><circle cx="40" cy="40" r="'+r+'" fill="none" stroke="'+col+'" stroke-width="7" stroke-linecap="round" stroke-dasharray="'+(c*p)+' '+c+'" transform="rotate(-90 40 40)"/><text x="40" y="45" text-anchor="middle" font-size="17" font-weight="600" fill="#1C1B19" font-family="Instrument Sans">'+n+'/'+tot+'</text></svg>';
}
function emptyState(){ $("result").innerHTML = '<div class="card emptystate"><div><div class="ghost"></div><p style="margin:0 0 6px;font-weight:600">The score, the brief as a story, and the top three fixes show up here.</p><p class="small">Want to see what a check looks like?</p><button class="btn out" id="sample" type="button">Try a weak sample</button></div></div>'; }
function errCard(t){ $("result").innerHTML = '<div class="card errcard"><p style="margin:0;font-weight:600">'+esc(t)+'</p></div>'; }
function reason(G, k){ var fail = G[k].items.filter(function(x){return !x[0];})[0]; return G[k].s==="" ? (FIX[k]||"Fill it in.") : (fail ? (WHY[fail[1]]||fail[1]) : FIX[k]); }
function showResult(v, raw, label){
  var G = {}; S.forEach(function(s){ G[s[0]] = grade(s,v); });
  var req = S.filter(function(s){ return !s[8]; });
  var nDone = req.filter(function(s){ return done(G[s[0]]); }).length;
  var open = PRIORITY.filter(function(k){ var s=S.filter(function(x){return x[0]===k;})[0]; return !s[8] ? !done(G[k]) : G[k].s==="a"; });
  var fixes = open.slice(0,3), rest = open.slice(3);
  var byk = {}; S.forEach(function(s){ byk[s[0]]=s; });
  var complete = nDone===REQ && !open.length;
  var topic = (v["Brief Topic"]||"").trim();
  var h = '<div class="card score">'+ring(nDone,REQ)+'<div><div class="verdict">'+(complete?"Complete":"Not complete")+'</div><div class="small" style="margin:0">'+esc(label)+'. '+nDone+' of '+REQ+' required fields done.'+(complete?' The checks cover structure, not whether the thinking is good. Have your strategist read it.':'')+'</div></div></div>';
  h += '<div class="card" style="margin-top:12px;padding:16px 20px"><p class="eyebrow">Does it tell a concise story?</p><p class="small" style="margin:-2px 0 8px">Get = strategic target, To = desired consumer behavior, By = benefit.</p>'+storyHTML(story(v))+'</div>';
  if (fixes.length){ h += '<p class="eyebrow" style="margin:20px 0 8px">Fix these first</p>'; fixes.forEach(function(k,i){ var s=byk[k], fail=G[k].items.filter(function(x){return !x[0];})[0]; h += '<div class="card fix"><div class="k">'+(i+1)+'. '+esc(s[2])+'</div><div class="why2">'+(G[k].s===""?"Empty":esc(fail?fail[1]:""))+'</div><p>'+esc(reason(G,k))+'</p>'+(s[9]?'<p style="margin-top:6px"><button class="link" data-rule="'+s[9]+'" type="button">Read the rule</button></p>':'')+'</div>'; }); }
  if (rest.length) h += '<p class="eyebrow" style="margin:20px 0 8px">Also open</p><div class="card" style="padding:6px 18px"><ul class="others">'+rest.map(function(k){ return '<li><b>'+esc(byk[k][2])+':</b> '+esc(reason(G,k))+'</li>'; }).join("")+'</ul></div>';
  h += '<p class="eyebrow" style="margin:20px 0 8px">Every field</p><div class="fgrid">'+S.map(function(s){ var st=G[s[0]].s; return '<span class="cell">'+dot(st==="" ? "r" : st)+esc(s[2])+'</span>'; }).join("")+'</div>';
  h += '<div class="legend" style="padding:10px 0 0"><span>'+dot("g")+'Passes</span><span>'+dot("f")+'Filled in</span><span>'+dot("a")+'Needs work</span><span>'+dot("r")+'Empty</span><span>'+dot("o")+'Optional, empty</span></div>';
  var st = story(v), fb = ["Brief check"+(topic?" for "+topic:"")+": "+nDone+" of "+REQ+" required fields done.","","The brief as a story:","Get: "+(st.get||"(can't tell)"),"To: "+(st.to||"(can't tell)"),"By: "+(st.by||"(can't tell)")];
  if (open.length){ fb.push("","What to fix:"); open.forEach(function(k,i){ fb.push((i+1)+". "+byk[k][2]+": "+reason(G,k)); }); }
  fb.push("","These checks cover structure, not quality.");
  var feedback = fb.join("\n");
  h += '<div class="card" style="margin-top:20px;padding:16px 20px"><p class="eyebrow">Next</p><div class="acts"><button class="btn primary" id="copyfb" type="button">Copy feedback</button><button class="btn out" id="fixwrite" type="button">Open in Write</button><button class="btn out" id="coach2" type="button">Copy brief and open Copilot</button></div><p class="msg" id="ctoast" role="status"></p><p class="note">Copy feedback gives you a note to send the writer: the story, and every fix with its reason. Open in Write loads this brief into Write, replacing your draft there.</p></div>';
  $("result").innerHTML = h;
  $("copyfb").addEventListener("click", function(){ copy(feedback,"ctoast"); });
  $("coach2").addEventListener("click", function(){ copy(coachPrompt(raw),"ctoast"); window.open(COPILOT,"_blank","noopener"); });
  $("fixwrite").addEventListener("click", function(e){ if (hasDraft() && !arm(e.target,"This replaces your draft in Write. Click again.")) return; loadIntoDraft(v); });
  if (mqPhone.matches) $("result").scrollIntoView({behavior:"smooth",block:"start"});
}
function vText(v){ return S.map(function(s){ return s[3].map(function(f){ return (s[3].length>1?f[0]:s[2]).toUpperCase()+"\n"+(v[f[0]]||""); }).join("\n\n"); }).join("\n\n"); }
function runText(){
  var text = $("paste").value;
  if (!text.trim()){ errCard("Paste a brief or drop a PDF first."); return; }
  var v = splitBrief(text);
  if (v.__n < 3){ errCard("No field headings found. Drop in the PDF instead, or paste the brief with its headings (\"Background,\" \"Business objectives,\" \"Truth\") on their own lines."); return; }
  showResult(v, text, "From pasted text");
}
function runPDF(file){
  readPDF(file).then(function(v){
    if (!v.__n){ errCard("This brief is empty. Every field still has the template's placeholder text."); return; }
    showResult(v, vText(v), file.name);
  }, function(e){ errCard(pdfMsg(e)); });
}
$("result").addEventListener("click", function(e){
  var r=e.target.closest("[data-rule]"); if (r && r.dataset.rule) toggleRule(r, r.closest(".card"));
  if (e.target.id==="sample"){ $("paste").value = SAMPLE; runText(); }
});
function copy(t,id){ var o=$(id); function done(m){ if(o) o.textContent=m; } try{ navigator.clipboard.writeText(t).then(function(){ done("Copied."); }, function(){ done("Copy was blocked by the browser."); }); }catch(e){ done("Copy was blocked by the browser."); } }
var SAMPLE = "BRIEF TOPIC: Meal Simple spring (weak sample)\n\nDESIRED CONSUMER BEHAVIOR\nIncrease Meal Simple purchases and drive awareness among busy families.\n\nBACKGROUND\nMeal Simple sales have been flat for two quarters. We want to remind shoppers it exists. We also want to support the spring seasonal push. Merchants have new items coming.\n\nBUSINESS OBJECTIVES\nGrow Meal Simple sales\n\nMARKETING OBJECTIVES\nDrive awareness and trial\n\nSTRATEGIC TARGET(S)\nW25-54, HHI $50K+, kids in the household\n\nTRUTH\nBusy moms don't have time to cook.\n\nMOTIVATION\nThey want something quick and easy from H-E-B.\n\nTENSION\nThey are busy.\n\nBENEFIT\nMeal Simple is fresh, fast, affordable and delicious.\n\nEXECUTIONAL MANDATORIES\nH-E-B logo. TV spot. Email.\n\nDELIVERABLES\nTV, email, in-store signage\n\nTIMING\nLive in late January.\n\nRESPONSIBLE\nMeal Simple MSM\n\nACCOUNTABLE\nDana Lee and Jenny";
$("run").addEventListener("click", runText);
$("clear").addEventListener("click", function(){ $("paste").value=""; emptyState(); });
var drop = $("drop");
$("pickpdf").addEventListener("click", function(){ $("pdfin").click(); });
$("pdfin").addEventListener("change", function(){ if (this.files[0]) runPDF(this.files[0]); this.value=""; });
["dragenter","dragover"].forEach(function(ev){ drop.addEventListener(ev, function(e){ e.preventDefault(); drop.classList.add("over"); }); });
["dragleave","drop"].forEach(function(ev){ drop.addEventListener(ev, function(e){ e.preventDefault(); drop.classList.remove("over"); }); });
drop.addEventListener("drop", function(e){ var f = e.dataTransfer.files[0]; if (f) runPDF(f); });
$("undobtn").addEventListener("click", undo);
$("checkdraft").addEventListener("click", function(){ show("check"); $("paste").value = draftText(); showResult(D, draftText(), "Your draft in Write"); });

/* ---------- reference ---------- */
/*RULES*/
var QSTOP = /^(the|a|an|is|are|when|what|how|do|does|i|my|to|of|for|in|on|and|or|it|be|should|can|where|who|why|which)$/;
function drawRef(q){
  var terms = (q||"").toLowerCase().split(/\W+/).filter(function(w){ return w && !QSTOP.test(w); });
  var nav = "", body = "";
  CHAPS.forEach(function(c,ci){
    var rules = c[4].filter(function(r){ if (!terms.length) return true; var t=(c[1]+" "+r[1]+" "+r[3]).toLowerCase().replace(/<[^>]+>/g," "); return terms.every(function(w){ return t.indexOf(w)>=0 || t.indexOf(w.replace(/s$/,""))>=0; }); });
    if (!rules.length) return;
    nav += '<button data-go="'+c[0]+'" type="button">'+(ci+1)+'. '+esc(c[1])+'</button>';
    body += '<section class="chap" id="'+c[0]+'"><p class="eyebrow">Chapter '+(ci+1)+'</p><h2>'+esc(c[1])+'</h2><p class="lede">'+esc(c[2])+'</p>'+(terms.length?'':'<div class="one"><small>If you read one thing</small>'+esc(c[3])+'</div>');
    rules.forEach(function(r){ body += '<div class="card rule" id="'+r[0]+'"><div class="rh"><span class="num">'+(ci+1)+'.'+(c[4].indexOf(r)+1)+'</span><h3>'+esc(r[1])+'</h3><span class="src '+r[2]+'">'+SRC[r[2]]+'</span></div><div class="body">'+r[3]+'</div></div>'; });
    body += '</section>';
  });
  $("rnav").innerHTML = nav || '<p class="small" style="padding:6px 10px">No match.</p>';
  $("refbody").innerHTML = body || '<div class="card" style="padding:20px"><p class="small" style="margin:0">Nothing matches "'+esc(q)+'". Try one word, like "insight" or "Friday".</p></div>';
  watchChapters();
}
var chapObs = null;
function watchChapters(){
  if (!("IntersectionObserver" in window)) return;
  if (chapObs) chapObs.disconnect();
  chapObs = new IntersectionObserver(function(ents){ ents.forEach(function(en){ if (en.isIntersecting){ [].forEach.call($("rnav").querySelectorAll("button"), function(b){ b.classList.toggle("on", b.dataset.go===en.target.id); }); } }); }, {rootMargin:"-90px 0px -70% 0px"});
  [].forEach.call($("refbody").querySelectorAll(".chap"), function(s){ chapObs.observe(s); });
}
$("rq").addEventListener("input", function(){ drawRef(this.value); });
$("rnav").addEventListener("click", function(e){ var b=e.target.closest("[data-go]"); if (b) $(b.dataset.go).scrollIntoView({behavior:"smooth"}); });
function findRule(id){ var hit=null; CHAPS.forEach(function(c){ c[4].forEach(function(r){ if (r[0]===id) hit=r; }); }); return hit; }
/* Show a rule in place, under the card that asked for it, so nobody loses their spot. */
function toggleRule(btn, card){
  var id = btn.dataset.rule, nextEl = card && card.nextElementSibling;
  if (nextEl && nextEl.classList.contains("rulecard")){ var same = nextEl.dataset.rule===id; nextEl.remove(); btn.textContent="Read the rule"; if (same) return; }
  var r = findRule(id); if (!r || !card) return;
  var d = document.createElement("div"); d.className = "card rulecard"; d.dataset.rule = id;
  d.innerHTML = '<p class="eyebrow">The rule · '+esc(SRC[r[2]])+'</p><h3 class="rt">'+esc(r[1])+'</h3><div class="body">'+r[3]+'</div><p style="margin:10px 0 0"><button class="link" data-full="'+id+'" type="button">Open in Reference</button></p>';
  card.after(d); btn.textContent = "Hide the rule";
  d.querySelector("[data-full]").addEventListener("click", function(){ goRule(id); });
}
function goRule(id){ $("rq").value=""; drawRef(""); show("ref"); var el=$(id); if (el){ el.scrollIntoView({block:"center"}); el.classList.add("hl"); setTimeout(function(){ el.classList.remove("hl"); },2500); } }

/* ---------- tabs ---------- */
var T = {write:"t-write",check:"t-check",ref:"t-ref"}, ORDER = ["write","check","ref"];
function show(v){
  Object.keys(T).forEach(function(k){ var b=$(T[k]); b.setAttribute("aria-selected",k===v); b.tabIndex = k===v?0:-1; $("v-"+k).classList.toggle("on",k===v); });
  document.body.dataset.view = v; window.scrollTo(0,0); try{ history.replaceState(null,"","#"+v); }catch(e){}
}
Object.keys(T).forEach(function(k){
  $(T[k]).addEventListener("click", function(){ show(k); });
  $(T[k]).addEventListener("keydown", function(e){ var i = ORDER.indexOf(k); if (e.key==="ArrowRight"||e.key==="ArrowLeft"){ var n = ORDER[(i+(e.key==="ArrowRight"?1:2))%3]; show(n); $(T[n]).focus(); e.preventDefault(); } });
});
emptyState(); drawRef(""); drawDoc(); focusSec(cur,false); commit(); updUndo();
var h0=(location.hash||"").slice(1); if (T[h0]) show(h0);
})();
