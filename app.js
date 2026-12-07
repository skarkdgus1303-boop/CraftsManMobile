const canvas=document.getElementById('board'),ctx=canvas.getContext('2d');
const names={lamp:'램프',switch:'스위치',socket:'콘센트',breaker:'차단기',relay:'릴레이',motor:'모터',terminal:'단자대',wire:'전선'};
let selectedPart='lamp',items=[],wires=[],picked=null,wireStart=null,dragging=false,history=[],future=[];
const status=document.getElementById('status');
function say(s){status.textContent=s}
function save(){history.push(JSON.stringify({items,wires}));if(history.length>60)history.shift();future=[]}
function restore(v){items=v.items;wires=v.wires;draw()}
function resize(){const r=canvas.getBoundingClientRect(),d=window.devicePixelRatio||1;canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);ctx.setTransform(d,0,0,d,0,0);draw()}
function point(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
function draw(){
 const w=canvas.clientWidth,h=canvas.clientHeight;ctx.clearRect(0,0,w,h);ctx.fillStyle='#e8eef0';ctx.fillRect(0,0,w,h);
 ctx.strokeStyle='#c5d0d5';ctx.lineWidth=1;for(let x=20;x<w;x+=20){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}for(let y=20;y<h;y+=20){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
 wires.forEach(a=>{ctx.strokeStyle='#dc2626';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(a.x1,a.y1);ctx.lineTo(a.x2,a.y2);ctx.stroke()});
 items.forEach((it,i)=>{ctx.save();ctx.translate(it.x,it.y);ctx.fillStyle=i===picked?'#bae6fd':'#fff';ctx.strokeStyle=i===picked?'#0284c7':'#334155';ctx.lineWidth=2;ctx.fillRect(-25,-19,50,38);ctx.strokeRect(-25,-19,50,38);ctx.fillStyle='#0f172a';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(it.label,0,0);ctx.restore()});
}
function hit(p){for(let i=items.length-1;i>=0;i--)if(Math.abs(items[i].x-p.x)<28&&Math.abs(items[i].y-p.y)<23)return i;return -1}
document.querySelectorAll('.part').forEach(b=>b.addEventListener('click',()=>{document.querySelector('.part.active')?.classList.remove('active');b.classList.add('active');selectedPart=b.dataset.part;document.getElementById('selectedName').textContent=names[selectedPart];say(names[selectedPart]+' 선택됨. 작업판을 눌러 배치하세요.')}));
canvas.addEventListener('pointerdown',e=>{const p=point(e),i=hit(p);if(i>=0){picked=i;dragging=true;canvas.setPointerCapture(e.pointerId);draw();return}if(selectedPart==='wire'){if(!wireStart){wireStart=p;say('전선 시작점을 선택했습니다. 끝점을 누르세요.')}else{save();wires.push({x1:wireStart.x,y1:wireStart.y,x2:p.x,y2:p.y});wireStart=null;say('전선을 연결했습니다.')}draw();return}save();items.push({x:p.x,y:p.y,type:selectedPart,label:names[selectedPart]});picked=items.length-1;say(names[selectedPart]+' 배치 완료.') ;draw()});
canvas.addEventListener('pointermove',e=>{if(!dragging||picked===null)return;const p=point(e);items[picked].x=p.x;items[picked].y=p.y;draw()});
canvas.addEventListener('pointerup',()=>{if(dragging){dragging=false;say('부품 위치를 변경했습니다.')}});
document.getElementById('deleteBtn').onclick=()=>{if(picked===null||picked<0)return;save();items.splice(picked,1);picked=null;draw();say('선택한 부품을 삭제했습니다.')};
document.getElementById('clearBtn').onclick=()=>{if(!confirm('작업판을 모두 비울까요?'))return;save();items=[];wires=[];picked=null;wireStart=null;draw();say('작업판을 비웠습니다.')};
document.getElementById('undoBtn').onclick=()=>{if(!history.length)return;future.push(JSON.stringify({items,wires}));restore(JSON.parse(history.pop()));say('실행 취소했습니다.')};
document.getElementById('redoBtn').onclick=()=>{if(!future.length)return;history.push(JSON.stringify({items,wires}));restore(JSON.parse(future.pop()));say('다시 실행했습니다.')};
const dlg=document.getElementById('helpDialog');document.getElementById('helpBtn').onclick=()=>dlg.showModal();document.getElementById('closeHelp').onclick=()=>dlg.close();
new ResizeObserver(resize).observe(canvas);window.addEventListener('resize',resize);resize();
