// TerrariumKit QA — jsdom. Hand-verified: d=20 area=314.2cm2; gravel2.5cm=0.79L char1=0.31 soil7=2.20; water 2.199*60=132ml; plants floor(314/90)=3; headroom30-10.5=19.5; cost450+3*120+250=1060.
const fs=require('fs');const{JSDOM}=require('../sundown/node_modules/jsdom');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m));};const errors=[];
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://abhiramunni.github.io/terrariumkit/',pretendToBeVisual:true,beforeParse(w){w.addEventListener('error',e=>errors.push(e.message));w.HTMLElement.prototype.scrollIntoView=function(){};}});
const d=dom.window.document,$=id=>d.getElementById(id);
const fire=el=>{el.dispatchEvent(new dom.window.Event('input',{bubbles:true}));el.dispatchEvent(new dom.window.Event('change',{bubbles:true}));};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const txt=id=>$(id).textContent.trim();
(async()=>{await sleep(80);
ok(txt('introTitle')==='TerrariumKit','intro title');
$('intro').click();ok($('intro').classList.contains('gone'),'intro skip');await sleep(450);
ok($('coach').classList.contains('open'),'coach opens');
$('coachNext').click();ok(txt('coachStep')==='Step 2 of 3','coach2');
$('coachNext').click();ok(txt('coachNext')==='Start planning','coach final label');
$('coachNext').click();ok(!$('coach').classList.contains('open'),'coach closes');
let s=JSON.parse(dom.window.localStorage.getItem('terrariumkit_v1'));ok(s.seenIntro&&s.onboarded,'flags saved');
// defaults hand-verified
ok($('layerBody').textContent.includes('0.79 L'),'gravel 0.79L '+$('layerBody').textContent);
ok($('layerBody').textContent.includes('0.31 L'),'charcoal 0.31L');
ok($('layerBody').textContent.includes('2.20 L'),'soil 2.20L');
ok(txt('plantCount')==='3','3 plants');
ok(txt('waterMl')==='132 ml','132ml got '+txt('waterMl'));
ok(txt('headroom')==='19.5 cm','headroom');
ok(txt('costTotal').includes('1,060'),'cost 1060 got '+txt('costTotal'));
ok(txt('jarCaption').includes('10.5'),'substrate depth');
// finder sunny -> succulent
d.querySelector('#lightChips [data-v="sunny"]').click();$('finderBtn').click();
ok($('vtype').value==='succulent','finder sets succulent');
ok(txt('finderOut').includes('succulent dish'),'finder text');
// succulent layers: gravel3 soil5 water soilL=1.57*30=47ml
ok(txt('waterMl')==='47 ml','succulent water 47 got '+txt('waterMl'));
ok($('layerBody').textContent.includes('Sandy'),'sandy soil label');
// back to closed, small height warning
$('vtype').value='closed';fire($('vtype'));$('height').value='15';fire($('height'));
ok(txt('layerVerdict').includes('Careful'),'low headroom warning');
$('height').value='30';fire($('height'));
ok(txt('layerVerdict').includes('That works'),'ok verdict');
// diameter change d=10 area78.5 soil vol0.55L plants max1
$('diam').value='10';fire($('diam'));ok(txt('plantCount')==='1','small jar 1 plant');
ok($('layerBody').textContent.includes('0.55 L'),'small soil 0.55');
$('diam').value='20';fire($('diam'));
// plants
ok(d.querySelectorAll('#plantGrid .plant').length===12,'12 plants');
d.querySelector('#plantFilters [data-f="succulent"]').click();
ok(d.querySelectorAll('#plantGrid .plant').length===3,'3 succulents');
d.querySelector('#plantFilters [data-f="low"]').click();
ok(d.querySelectorAll('#plantGrid .plant').length===3,'3 low light');
d.querySelector('#plantFilters [data-f="all"]').click();
d.querySelector('[data-save="Fittonia (nerve plant)"]').click();
s=JSON.parse(dom.window.localStorage.getItem('terrariumkit_v1'));ok(s.saved.includes('Fittonia (nerve plant)'),'saved plant persisted');
d.querySelector('#plantFilters [data-f="saved"]').click();
ok(d.querySelectorAll('#plantGrid .plant').length===1,'saved filter 1');
d.querySelector('#plantFilters [data-f="all"]').click();
// checklist
ok(d.querySelectorAll('#checkList .check').length===8,'8 steps');
let c=d.querySelector('input[data-i="0"]');c.checked=true;c.dispatchEvent(new dom.window.Event('change',{bubbles:true}));
ok(txt('buildPct')==='13%','13% after 1/8 got '+txt('buildPct'));
$('resetBuild').click();ok(txt('buildPct')==='0%','reset checklist');
// jar log validation + add
$('addJar').click();ok(txt('jarMsg').includes('name'),'name validation');
$('jarName').value='Desk forest';$('jarCost').value='800';$('addJar').click();
ok(txt('logCount')==='1','1 jar');ok(txt('logCost').includes('800'),'cost total');
ok($('jarList').textContent.includes('Desk forest'),'jar listed');
ok(txt('logDue')==='0','none due (watered today)');
// old date -> due
$('jarName').value='Old jar';$('jarDate').value='2020-01-01';$('jarCost').value='200';$('addJar').click();
ok(txt('logDue')==='1','1 due');ok(txt('logCost').includes('1,000'),'total 1000');
d.querySelector('[data-water="1"]').click();ok(txt('logDue')==='0','watered clears due');
d.querySelector('[data-del="1"]').click();ok(txt('logCount')==='1','delete works');
// quiz: answer all correctly (indices 1,1,1,2,1,1)
const ans=[1,1,1,2,1,1];
for(let i=0;i<6;i++){d.querySelector('[data-o="'+ans[i]+'"]').click();ok(txt('quizWhy').startsWith('Correct'),'quiz q'+(i+1)+' correct');$('quizNext').click();}
ok(txt('quizQ').includes('6 / 6'),'perfect score '+txt('quizQ'));
ok(txt('quizBest').includes('6'),'best saved');
$('quizRestart').click();ok(txt('quizMeta').includes('Question 1'),'quiz restart');
// guides
ok(d.querySelectorAll('#guideGrid details').length===6,'6 guides');
// erase two-tap
$('eraseBtn').click();ok(txt('eraseBtn').includes('again'),'erase armed');
$('eraseBtn').click();ok(txt('logCount')==='0','erased jars');ok(txt('eraseMsg').includes('Erased'),'erase msg');
ok(errors.length===0,'zero uncaught errors: '+errors.join(';'));
console.log(pass+'/'+(pass+fail)+' passed');process.exit(fail?1:0);})();
