
const $=id=>document.getElementById(id);
function rand(n){const a=new Uint32Array(1);const limit=Math.floor(4294967296/n)*n;do{crypto.getRandomValues(a)}while(a[0]>=limit);return a[0]%n}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
let lastTeams=[];
function names(){return $('names').value.split(/[\n,]+/).map(s=>s.trim()).filter(Boolean)}
function updateCount(){const n=names();$('count').textContent=n.length+' participants';const dup=n.filter((v,i)=>n.indexOf(v)!==i);$('dup').textContent=dup.length?'Duplicates: '+[...new Set(dup)].join(', '):''}
function generate(){
 let n=names(); if($('dedupe').checked)n=[...new Set(n)];
 const exclude=$('exclude').value.split(/[\n,]+/).map(s=>s.trim()).filter(Boolean); n=n.filter(x=>!exclude.includes(x));
 if(n.length<2){alert('Enter at least 2 names');return}
 let teamsCount=parseInt($('teams').value)||2; const per=parseInt($('per').value)||0;
 if(per>0)teamsCount=Math.ceil(n.length/per);
 if(teamsCount<1||teamsCount>n.length){alert('Invalid number of teams');return}
 shuffle(n); lastTeams=Array.from({length:teamsCount},()=>[]);
 n.forEach((name,i)=>lastTeams[i%teamsCount].push(name));
 const custom=$('teamNames').value.split(',').map(s=>s.trim()).filter(Boolean);
 const colors=['#2563eb','#9333ea','#0891b2','#db2777','#ea580c','#16a34a','#ca8a04','#dc2626'];
 $('results').innerHTML=lastTeams.map((t,i)=>{
   const captain=$('captains').checked&&t.length?t[0]:null;
   return `<div class="team" style="background:${colors[i%colors.length]}"><h3>${custom[i]||'Team '+(i+1)} (${t.length})</h3><ul>${t.map(x=>`<li>${x}${x===captain?' 👑 Captain':''}</li>`).join('')}</ul><button class="secondary" onclick="copyText('${t.join(', ')}')">Copy team</button></div>`}).join('');
 saveHistory();
}
function copyText(t){navigator.clipboard&&navigator.clipboard.writeText(t);alert('Copied')}
function allText(){return lastTeams.map((t,i)=>'Team '+(i+1)+': '+t.join(', ')).join('\n')}
function download(name,content,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click()}
function saveHistory(){let h=JSON.parse(localStorage.getItem('tsHistory')||'[]');h.unshift({time:new Date().toLocaleString(),teams:lastTeams});localStorage.setItem('tsHistory',JSON.stringify(h.slice(0,20)));renderHistory()}
function renderHistory(){const el=$('history');if(!el)return;let h=JSON.parse(localStorage.getItem('tsHistory')||'[]');el.innerHTML=h.map((x,i)=>`<p>${x.time} — ${x.teams.length} teams <button class="secondary" onclick="restore(${i})">Restore</button></p>`).join('')||'<p>No history yet.</p>'}
function restore(i){let h=JSON.parse(localStorage.getItem('tsHistory')||'[]');lastTeams=h[i].teams;$('results').innerHTML=lastTeams.map((t,j)=>`<div class="team" style="background:#2563eb"><h3>Team ${j+1} (${t.length})</h3><ul>${t.map(x=>'<li>'+x+'</li>').join('')}</ul></div>`).join('')}
function preset(mode){const map={sports:[2,0],classroom:[4,0],gaming:[2,5],office:[3,0],partner:[0,2],group:[4,0]};const p=map[mode];if(p){$('teams').value=p[0]||Math.ceil(names().length/2);$('per').value=p[1]}generate()}
document.addEventListener('DOMContentLoaded',()=>{
 if(localStorage.getItem('tsTheme')==='light')document.body.classList.add('light');
 const tb=$('themeBtn');if(tb)tb.onclick=()=>{document.body.classList.toggle('light');localStorage.setItem('tsTheme',document.body.classList.contains('light')?'light':'dark')};
 const ta=$('names');if(ta){ta.addEventListener('input',updateCount);updateCount();renderHistory()}
 const file=$('file');if(file)file.onchange=e=>{const f=e.target.files[0];if(f)f.text().then(t=>{$('names').value=t;updateCount()})};
});
