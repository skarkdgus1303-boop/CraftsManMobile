const $=id=>document.getElementById(id);
const modes={lift:"승강기기능사",electric:"전기기능사",master:"전기기능장"};
const catalog={
"배선/배관":[["wire","전선"],["pipe","전선관"],["duct","PVC 덕트"],["saddle","새들"],["box","사각박스"],["box2","2구 사각박스"],["water","FLS 수통"]],
"스위치/입력":[["pb","푸쉬버튼 NO"],["pb_nc","푸쉬버튼 NC"],["pb_blue","청색 푸쉬버튼"],["selector","셀렉터 스위치"],["limit","리미트 스위치"],["float","플로트레스 스위치"]],
"표시/출력":[["lamp","램프"],["lamp_white","백색 램프"],["buzzer","부저"],["bell","벨"],["motor","3상 모터"],["motor_yd","Y-Δ 모터"]],
"릴레이/제어":[["relay","릴레이"],["relay14","14핀 릴레이"],["timer","타이머"],["flasher","플리커"],["mc","전자접촉기 MC"],["eocr","EOCR"],["fls","플로트레스"],["cap","CAP"]],
"전원/보호":[["mccb","배선용 차단기"],["fuse","퓨즈 홀더"],["tester","벨 테스터기"],["main","메인 차단기"]],
"단자/소켓":[["terminal4","4핀 단자대"],["terminal10","10핀 단자대"],["socket","릴레이 소켓"],["socket14","14핀 소켓"]],
"PLC":[["plc","PLC (XG 계열)"],["input","PLC 입력"],["output","PLC 출력"]]
};
const labels=Object.fromEntries(Object.values(catalog).flat().map(x=>[x[0],x[1]]));
let mode="electric",activeCat=Object.keys(catalog)[0],activePart="lamp",items=[],wires=[],selected=-1,wireMode=false,wireFrom=-1,powered=false,currentView=false,pathView=false,zoom=1,history=[],future=[],drag=null;
const canvas=$("board"),ctx=canvas.getContext("2d");
function status(s){$("status").textContent=s}
function snapshot(){return JSON.stringify({items,wires,powered})}
function saveHistory(){history.push(snapshot());if(history.length>80)history.shift();future=[]}
function restore(s){let o=JSON.parse(s);items=o.items||[];wires=o.wires||[];powered=!!o.powered;selected=-1;render();draw()}
function point(e){let r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width/zoom,y:(e.clientY-r.top)*canvas.height/r.height/zoom}}
function resize(){let r=canvas.getBoundingClientRect(),d=window.devicePixelRatio||1;canvas.width=Math.max(1,Math.floor(r.width*d));canvas.height=Math.max(1,Math.floor(r.height*d));draw()}
function render(){ $("counts").textContent=`부품 ${items.length} · 배선 ${wires.length}`;draw();inspect()}
function draw(){
 let w=canvas.width/(window.devicePixelRatio||1),h=canvas.height/(window.devicePixelRatio||1),d=window.devicePixelRatio||1;
 ctx.setTransform(d*zoom,0,0,d*zoom,0,0);ctx.clearRect(0,0,w/zoom,h/zoom);ctx.fillStyle="#e7eef1";ctx.fillRect(0,0,w/zoom,h/zoom);
 ctx.strokeStyle="#cbd6dc";ctx.lineWidth=1;for(let x=0;x<w/zoom;x+=24){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h/zoom);ctx.stroke()}for(let y=0;y<h/zoom;y+=24){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w/zoom,y);ctx.stroke()}
 if(pathView){ctx.strokeStyle="#7dd3fc";ctx.lineWidth=5;ctx.setLineDash([7,7]);for(let y=40;y<h/zoom;y+=95){ctx.beginPath();ctx.moveTo(15,y);ctx.lineTo(w/zoom-15,y);ctx.stroke()}ctx.setLineDash([])}
 wires.forEach(wi=>{ctx.strokeStyle=powered?"#dc2626":"#2563eb";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(wi.x1,wi.y1);ctx.lineTo(wi.x2,wi.y2);ctx.stroke();if(currentView&&powered){ctx.fillStyle="#f59e0b";ctx.beginPath();ctx.arc((wi.x1+wi.x2)/2,(wi.y1+wi.y2)/2,4,0,Math.PI*2);ctx.fill()}});
 items.forEach((it,i)=>{ctx.save();ctx.translate(it.x,it.y);ctx.rotate((it.rot||0)*Math.PI/180);ctx.fillStyle=i===selected?"#bae6fd":(it.on&&powered?"#bbf7d0":"#fff");ctx.strokeStyle=i===selected?"#0284c7":"#334155";ctx.lineWidth=2;let bw=it.type==="pipe"||it.type==="duct"?70:54,bh=it.type==="pipe"||it.type==="duct"?20:38;ctx.fillRect(-bw/2,-bh/2,bw,bh);ctx.strokeRect(-bw/2,-bh/2,bw,bh);ctx.fillStyle="#0f172a";ctx.font="bold 10px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";let t=it.label;ctx.fillText(t.length>8?t.slice(0,8):t,0,0);if(it.on&&powered){ctx.fillStyle="#16a34a";ctx.beginPath();ctx.arc(bw/2-4,-bh/2+4,4,0,Math.PI*2);ctx.fill()}ctx.restore()});
 ctx.setTransform(1,0,0,1,0,0);
}
function hit(p){for(let i=items.length-1;i>=0;i--)if(Math.abs(items[i].x-p.x)<34&&Math.abs(items[i].y-p.y)<27)return i;return -1}
function inspect(){let it=items[selected];$("inspectText").innerHTML=it?`<b>${it.label}</b><br>종류: ${it.type}<br>위치: ${Math.round(it.x)}, ${Math.round(it.y)}<br>회전: ${it.rot||0}°<br>상태: ${it.on?"ON":"OFF"}<br><small>조작: 기기 조작 버튼 또는 E</small>`:"작업판의 부품을 선택하면 정보와 조작법이 표시됩니다."}
function buildCategories(){let el=$("categories");el.innerHTML="";Object.keys(catalog).forEach(c=>{let b=document.createElement("button");b.textContent=c;b.className=c===activeCat?"active":"";b.onclick=()=>{activeCat=c;buildCategories();buildParts()};el.append(b)})}
function buildParts(){let el=$("parts");el.innerHTML="";catalog[activeCat].forEach(([id,name])=>{if(mode!=="master"&&["plc","input","output","relay14","socket14","pb_blue","duct"].includes(id))return;let b=document.createElement("button");b.className="part"+(activePart===id?" active":"");b.textContent=name;b.onclick=()=>{activePart=id;wireMode=false;wireFrom=-1;buildParts();$("toolHint").textContent=name+" 선택됨 · 작업판을 눌러 설치";status(name+" 선택");};el.append(b)})}
function openMode(m){mode=m;$("modeName").textContent=modes[m];$("lobby").classList.add("hidden");$("game").classList.remove("hidden");buildCategories();buildParts();resize();status(modes[m]+" 실습을 시작했습니다.")}
document.querySelectorAll(".mode").forEach(b=>b.onclick=()=>openMode(b.dataset.mode));
$("homeBtn").onclick=()=>{$("game").classList.add("hidden");$("lobby").classList.remove("hidden")};
canvas.addEventListener("pointerdown",e=>{let p=point(e),i=hit(p);if(i>=0){selected=i;if(wireMode){if(wireFrom<0){wireFrom=i;status("전선 시작 부품을 선택했습니다. 연결할 부품을 선택하세요.")}else if(wireFrom!==i){saveHistory();let a=items[wireFrom],b=items[i];wires.push({x1:a.x,y1:a.y,x2:b.x,y2:b.y,a:wireFrom,b:i});wireFrom=-1;status("두 부품을 연결했습니다.")}render();return}drag={i,dx:p.x-items[i].x,dy:p.y-items[i].y};canvas.setPointerCapture(e.pointerId);render();return}
 if(wireMode){status("부품을 선택해서 연결하세요.");return}
 saveHistory();items.push({type:activePart,label:labels[activePart]||activePart,x:p.x,y:p.y,rot:0,on:false});selected=items.length-1;render();status(labels[activePart]+" 배치 완료")});
canvas.addEventListener("pointermove",e=>{if(!drag)return;let p=point(e);items[drag.i].x=p.x-drag.dx;items[drag.i].y=p.y-drag.dy;draw()});
canvas.addEventListener("pointerup",()=>{if(drag){drag=null;render();status("부품 위치 변경") }});
$("wireMode").onclick=()=>{wireMode=!wireMode;wireFrom=-1;$("wireMode").classList.toggle("active",wireMode);status(wireMode?"전선 연결 모드: 시작 부품과 끝 부품을 차례로 선택":"부품 배치 모드")};
$("deleteBtn").onclick=()=>{if(selected<0)return;saveHistory();let idx=selected;items.splice(idx,1);wires=wires.filter(w=>w.a!==idx&&w.b!==idx).map(w=>({...w,a:w.a>idx?w.a-1:w.a,b:w.b>idx?w.b-1:w.b}));selected=-1;render();status("선택 부품 삭제")};
$("clearBtn").onclick=()=>{if(!confirm("작업판을 모두 비울까요?"))return;saveHistory();items=[];wires=[];selected=-1;powered=false;render();status("작업판 초기화")};
$("undoBtn").onclick=()=>{if(!history.length)return;future.push(snapshot());restore(history.pop());status("실행 취소")};
$("redoBtn").onclick=()=>{if(!future.length)return;history.push(snapshot());restore(future.pop());status("다시 실행")};
$("rotateBtn").onclick=()=>{if(selected<0)return;saveHistory();items[selected].rot=((items[selected].rot||0)+90)%360;render()};
function toggle(){if(selected<0)return;saveHistory();items[selected].on=!items[selected].on;render();status(items[selected].label+(items[selected].on?" ON":" OFF"))}
$("toggleBtn").onclick=toggle;window.addEventListener("keydown",e=>{if(e.key.toLowerCase()==="e")toggle();if(e.key==="Escape"){wireMode=false;wireFrom=-1}});
$("powerBtn").onclick=()=>{powered=!powered;$("powerBtn").textContent=powered?"전원 ON":"전원 OFF";$("powerBtn").classList.toggle("on",powered);draw();status(powered?"전원을 인가했습니다.":"전원을 차단했습니다.")};
$("currentBtn").onclick=()=>{currentView=!currentView;draw();status("전류 표시 "+(currentView?"ON":"OFF"))};
$("pathBtn").onclick=()=>{pathView=!pathView;draw();status("배선 경로 표시 "+(pathView?"ON":"OFF"))};
$("zoomIn").onclick=()=>{zoom=Math.min(2,zoom+.1);draw()};$("zoomOut").onclick=()=>{zoom=Math.max(.6,zoom-.1);draw()};
function saveLocal(){localStorage.setItem("craftsman_"+mode,snapshot());status("현재 작업을 브라우저에 저장했습니다.")}
function loadLocal(){let s=localStorage.getItem("craftsman_"+mode);if(!s){status("저장된 작업이 없습니다.");return}saveHistory();restore(s);status("저장된 작업을 불러왔습니다.")}
$("saveBtn").onclick=saveLocal;$("loadBtn").onclick=loadLocal;
$("exportBtn").onclick=()=>{let blob=new Blob([JSON.stringify({mode,items,wires,powered},null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="CraftsMan-work.json";a.click();URL.revokeObjectURL(a.href);status("작업 파일을 내보냈습니다.")};
$("importFile").onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let o=JSON.parse(await f.text());saveHistory();items=o.items||[];wires=o.wires||[];powered=!!o.powered;render();status("작업 파일을 가져왔습니다.")}catch{status("파일을 읽지 못했습니다.")}e.target.value=""};
$("helpBtn").onclick=()=>$("help").showModal();$("closeHelp").onclick=()=>$("help").close();
new ResizeObserver(resize).observe($("boardWrap"));window.addEventListener("resize",resize);
