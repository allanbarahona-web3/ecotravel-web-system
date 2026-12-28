
(()=>{const q=id=>document.getElementById(id),page=q('public-fields'),lang=page.dataset.lang,en=lang==='en';
const parts=new Intl.DateTimeFormat("en",{timeZone:"America/Costa_Rica",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()); const datePart=type=>parts.find(part=>part.type===type).value; const today=[datePart("year"),datePart("month"),datePart("day")].join("-"),a=q('trip-start'),d=q('trip-end'),aa=q('alt-start'),ad=q('alt-end'),mode=q('date-mode'),btn=q('send-wa');
const whatsapp=btn.href.split('?')[0], greeting=new URL(btn.href).searchParams.get('text');
const fmt=new Intl.DateTimeFormat(en?'en-US':'es-CR',{dateStyle:'medium',timeZone:'UTC'});
const shortDay=new Intl.DateTimeFormat(en?'en-US':'es-CR',{weekday:'short',timeZone:'UTC'});
const shortMonth=new Intl.DateTimeFormat(en?'en-US':'es-CR',{month:'short',timeZone:'UTC'});
const dt=x=>new Date(x+'T12:00:00Z'), fmtDay=x=>fmt.format(dt(x)),shift=(x,n)=>new Date(+dt(x)+n*86400000).toISOString().slice(0,10);
let anchor=today;
const range=(x,y)=>!x?'':fmtDay(x)+(y&&y!==x?' – '+fmtDay(y):'');
function paint(focus){q('public-week').textContent=fmtDay(anchor)+' – '+fmtDay(shift(anchor,6));q('week-back').disabled=anchor<=today;
 const children=[];for(let i=0;i<7;i++){const date=shift(anchor,i),obj=dt(date),b=document.createElement('button');b.type='button';b.className='day'+(date>a.value&&date<d.value?' between':'');b.dataset.countryDate=date;b.setAttribute('aria-label',fmtDay(date));b.setAttribute('aria-pressed',String(date===a.value||date===d.value));
 for(const [tag,txt] of [['small',shortDay.format(obj)],['strong',String(obj.getUTCDate())],['small',shortMonth.format(obj)]]){const child=document.createElement(tag);child.textContent=txt;b.append(child);}children.push(b);}
 q('public-days').replaceChildren(...children);if(focus)children.find(x=>x.dataset.countryDate===focus)?.focus();}
function sync(){const open=mode.value==='open',flex=mode.value==='flex';q('preferred').hidden=open;q('alternative').hidden=!flex||!a.value;d.min=a.value||today;ad.min=aa.value||today;
 const invalid=en?'The end date cannot be earlier than the start date.':'El fin del viaje no puede ser anterior al inicio.';
 d.setCustomValidity(d.value&&(!a.value||d.value<a.value)?invalid:'');ad.setCustomValidity(ad.value&&(!aa.value||ad.value<aa.value)?invalid:'');
 q('public-range').textContent=range(a.value,d.value)||(en?'No dates selected':'Sin fechas seleccionadas');
 const rows=[greeting],where=q('where').value.trim(),num=q('people').value,extra=q('extra').value.trim();
 if(where)rows.push((en?'Destination or places: ':'Destino o lugares: ')+where);
 if(num)rows.push((en?'Travelers: ':'Viajeros: ')+num);
 if(!open&&a.value){rows.push((flex?(en?'Preferred dates: ':'Fechas preferidas: '):(en?'Travel dates: ':'Fechas de viaje: '))+range(a.value,d.value));if(flex&&aa.value)rows.push((en?'Alternative dates: ':'Fechas alternativas: ')+range(aa.value,ad.value));}
 else if(flex)rows.push(en?'Travel dates are flexible.':'Mis fechas son flexibles.');
 if(extra)rows.push((en?'Details: ':'Detalles: ')+extra);btn.href=whatsapp+'?text='+encodeURIComponent(rows.join('\n'));
}
q('public-days').addEventListener('click',e=>{const b=e.target.closest('button[data-country-date]');if(!b)return;const x=b.dataset.countryDate;if(!a.value||d.value||x<a.value){a.value=x;d.value='';}else d.value=x;sync();paint(x);});
q('week-back').addEventListener('click',()=>{const p=shift(anchor,-7);anchor=p<today?today:p;paint();});
q('week-next').addEventListener('click',()=>{anchor=shift(anchor,7);paint();});
for(const el of [q('where'),q('people'),q('extra'),a,d,aa,ad])el.addEventListener('input',()=>{sync();if(el===a||el===d){if(el.value&&el.validity.valid&&(el.value<anchor||el.value>shift(anchor,6)))anchor=el.value;paint();}});
mode.addEventListener('change',()=>{if(mode.value!=='flex'){aa.value='';ad.value='';}sync();});
btn.addEventListener('click',e=>{sync();const checks=[q('people')];if(mode.value==='exact')a.required=true;else a.required=false;if(mode.value!=='open')checks.push(a,d);if(mode.value==='flex'&&a.value)checks.push(aa,ad);const bad=checks.find(el=>!el.validity.valid);if(bad){e.preventDefault();const section=bad.closest('details');if(section)section.open=true;bad.reportValidity();}});
a.min=aa.min=today;sync();paint();})();