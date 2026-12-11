/* ---------- dates ----------
   Work types: [key, label, weeks needed, weeks before live that direction locks, weeks before live of the shoot]
   Channel minimums: [key, label, weeks]. The longest of work type and channels sets kickoff.
   To change a rule, edit these two arrays. Holidays are in holiday() below. */
var WT = [["marquee","Marquee",24,11,9],["extended","Extended (TV)",20,11,9],["standard","Standard",13,8,6],["express","Express",11,7,5],["revision","Revision",7,null,null]];
var CH = [["tv","TV",20],["sign","Signage prototype",18],["ooh","OOH",13]];
var CALENDAR_WEEKS = 8, CREW_WEEKS = 4, PREPRO_WEEKS = 2; /* Liz Zorek, Dec 2026: get on the studio calendar 8 to 10 weeks before the shoot. The tool shows the latest, 8. */
function parse(s){ if(!s) return null; var p=s.split("-"); if (p.length!==3) return null; var d=new Date(+p[0],+p[1]-1,+p[2]); return isNaN(d)?null:d; }
function add(d,n){ var x=new Date(d.getFullYear(),d.getMonth(),d.getDate()); x.setDate(x.getDate()+n); return x; }
function thu(d){ return add(d,-((d.getDay()-4+7)%7)); }
function mon(d){ return add(d,-((d.getDay()+6)%7)); }
var MO=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"], DW=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
function fmt(d){ return DW[d.getDay()]+" "+MO[d.getMonth()]+" "+d.getDate()+", "+d.getFullYear(); }
function nthDow(y,m,dow,n){ var d=new Date(y,m,1),c=0; while(true){ if(d.getDay()===dow && ++c===n) return d; d=add(d,1); } }
function lastDow(y,m,dow){ var d=new Date(y,m+1,0); while(d.getDay()!==dow) d=add(d,-1); return d; }
function same(a,b){ return a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate(); }
function observed(y,m,day){ var d=new Date(y,m,day); if (d.getDay()===6) return add(d,-1); if (d.getDay()===0) return add(d,1); return d; }
function holiday(d){
  var y=d.getFullYear(), tg=nthDow(y,10,4,4);
  var list=[observed(y,0,1),lastDow(y,4,1),observed(y,6,4),nthDow(y,8,1,1),tg,add(tg,1),new Date(y,11,24),observed(y,11,25),observed(y+1,0,1)];
  return list.some(function(h){ return same(h,d); });
}
function holidayWeek(d){ var m=mon(d); for (var i=0;i<5;i++) if (holiday(add(m,i))) return true; return false; }
function workday(d){ var x=d; while (holiday(x) || x.getDay()===0 || x.getDay()===6) x=add(x,-1); return x; }
function today(){ var n=new Date(); return new Date(n.getFullYear(),n.getMonth(),n.getDate()); }

var P = {};
function calc(){
  var live = parse(P.live); if (!live) return null;
  var w = WT.filter(function(x){return x[0]===(P.wt||"standard");})[0] || WT[2];
  var need = w[2], by = w[1]+" work type";
  (P.ch||[]).forEach(function(c){ var o = CH.filter(function(x){return x[0]===c;})[0]; if (o && o[2]>need){ need=o[2]; by=o[1]+" minimum"; } });
  var kick0 = thu(add(live,-7*need)), kick = workday(kick0), brief = workday(add(kick0,-6));
  var rows = [["Brief due, noon", brief, ""],["Kickoff", kick, ""]];
  var shoot = null, flags = [];
  if (w[4] && P.shoot !== "none") {
    shoot = mon(add(live,-7*w[4]));
    rows.push(["On the studio calendar by", workday(add(shoot,-7*CALENDAR_WEEKS)), "Studio"]);
    rows.push(["Crew booked", workday(add(shoot,-7*CREW_WEEKS)), "Studio"]);
    rows.push(["Pre-pro", workday(add(shoot,-7*PREPRO_WEEKS)), "Studio"]);
    rows.push(["Direction locked", workday(add(live,-7*w[3])), ""]);
    rows.push(["Shoot, week of", shoot, "Studio"]);
    if (holidayWeek(shoot)) flags.push("The shoot lands in a holiday week. Check studio availability.");
    var cal = add(shoot,-7*CALENDAR_WEEKS);
    if (cal < kick) flags.push("Ask the studio for a hold as soon as you know there will be a shoot, before kickoff. The studio needs 8 to 10 weeks before the shoot, and this work type leaves less than that after kickoff.");
    else if (cal <= add(kick,7)) flags.push("The studio hold goes in around kickoff, so the brief has to say what the shoot needs.");
    if (need > w[2]) flags.push("The "+by+" moves kickoff earlier, but not the shoot. Confirm the shoot week with the PM team.");
  } else if (w[3]) rows.push(["Direction locked", workday(add(live,-7*w[3])), ""]);
  if (!w[4] && P.shoot !== "none") flags.push(w[1]+" work has no new shoot. If you need one, pick a different work type.");
  rows.push(["Live", live, ""]);
  rows.sort(function(a,b){ return a[1]-b[1]; });
  if (!same(kick,kick0)) flags.push("Kickoff moved to "+fmt(kick)+" because of a holiday. That leaves less time after the brief is due.");
  if (live < today()) flags.unshift("The live date has already passed.");
  else if (brief < today()) flags.unshift("The brief was due "+fmt(brief)+", set by the "+by+". Talk to the PM team and the studio about what to cut or move.");
  var end = parse(P.end); if (end && end < live) flags.push("The campaign ends before it starts. Check the end date.");
  if (live.getDay()===0 || live.getDay()===6) flags.push("The live date is on a weekend.");
  return {rows:rows, flags:flags, need:need, by:by, w:w};
}
