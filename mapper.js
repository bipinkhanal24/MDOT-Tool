// Map a vendor TSD sheet (array of row objects keyed by header) to engine records.
(function(root){
function findCol(cols, name){const n=name.toLowerCase().replace(/\s+/g,'');return cols.find(c=>String(c).toLowerCase().replace(/\s+/g,'')===n)}
const REQ=['ROAD_NO','DIRECTION','INSIGHT_CHAINAGE_FROM (mi)','STRAIN_GAUGE_RIGHT (lb)','D0 (mils)','D8 (mils)','D12 (mils)','D18 (mils)','D24 (mils)','D36 (mils)','D48 (mils)','D60 (mils)','D72 (mils)','FROM_LATITUDE (deg)','FROM_LONGITUDE (deg)','SURFACE_TEMPERATURE (F)','AIR_TEMPERATURE (F)','SURVEY_DATE','TIME_STAMP'];
function toSerial(v){
  if(v instanceof Date) return (v.getTime()-Date.UTC(1899,11,30))/864e5 - v.getTimezoneOffset()*0; // SheetJS gives UTC-based dates with UTC:true
  if(typeof v==='number') return v;
  if(typeof v==='string'&&v.trim()){const d=new Date(v.replace(' ','T')+(v.length<=10?'T00:00:00Z':'Z'));if(!isNaN(d))return (d.getTime()-Date.UTC(1899,11,30))/864e5}
  return NaN}
function mapRows(rows){
  if(!rows.length) throw new Error('The sheet has no rows.');
  const cols=Object.keys(rows[0]); const C={};
  const miss=[];for(const k of REQ){const c=findCol(cols,k);if(c===undefined)miss.push(k);else C[k]=c}
  if(miss.length) throw new Error('Missing columns: '+miss.join(', '));
  const slopeCols=cols.map(c=>[c,/^RawSlope\s*([-+]?\d+)/i.exec(String(c))]).filter(x=>x[1]);
  const opt=k=>findCol(cols,k);
  const tl=opt('TO_LATITUDE (deg)'),tn=opt('TO_LONGITUDE (deg)'),sci=opt('SCI_12'),cadt=opt('CADT'),cto=opt('INSIGHT_CHAINAGE_TO (mi)'),hk=opt('HAWKEYE_URL');
  const num=v=>v===''||v===null||v===undefined?NaN:+v;
  return rows.map(r=>{
    const o={ROAD_NO:String(r[C.ROAD_NO]??'').trim(),DIRECTION:String(r[C.DIRECTION]??'').trim(),MP:num(r[C['INSIGHT_CHAINAGE_FROM (mi)']]),LOAD:num(r[C['STRAIN_GAUGE_RIGHT (lb)']]),
      LAT:num(r[C['FROM_LATITUDE (deg)']]),LON:num(r[C['FROM_LONGITUDE (deg)']]),TSUR:num(r[C['SURFACE_TEMPERATURE (F)']]),TAIR:num(r[C['AIR_TEMPERATURE (F)']])};
    for(const k of [0,8,12,18,24,36,48,60,72]){const v=num(r[C[`D${k} (mils)`]]);o['D'+k]=Number.isFinite(v)?-v:NaN}
    o.slopes={};for(const [c,m] of slopeCols)o.slopes[m[1]]=num(r[c]);
    const sd=toSerial(r[C.SURVEY_DATE]),ts=toSerial(r[C.TIME_STAMP]);
    o.DATE=Math.floor(sd+1e-9)+(ts-Math.floor(ts+1e-9));
    o.TLAT=tl?num(r[tl]):NaN;o.TLON=tn?num(r[tn]):NaN;o.SCI12V=sci?num(r[sci]):NaN;o.CADT=cadt?num(r[cadt]):NaN;o.MPTO=cto?num(r[cto]):NaN;
    o.HK=hk&&/^https:\/\//.test(String(r[hk]))?String(r[hk]):'';
    return o});
}
root.TSDMap={mapRows,REQ};
})(typeof window!=='undefined'?window:globalThis);
