import {randomInt, randomBytes} from 'node:crypto';
const prop=(name,icon,group,price,rent)=>({type:'property',name,icon,group,price,rent});
export const tiles=[
{type:'start',name:'Quảng trường',icon:'🏁'},
prop('Hẻm Cà Phê','☕','amber',100,20),
{type:'event',name:'Tin Thành Phố',icon:'✦'},
prop('Chợ Đêm','🏮','amber',120,24),
{type:'tax',name:'Phí Dịch Vụ',icon:'🧾',amount:50},
prop('Phố Ẩm Thực','🍜','amber',150,30),
{type:'rest',name:'Công Viên',icon:'🌳'},
prop('Bến Sông','⛵','teal',180,36),
{type:'event',name:'Cơ Hội',icon:'✦'},
prop('Phố Sách','📚','teal',200,40),
prop('Rạp Phim','🎬','teal',220,44),
{type:'tax',name:'Bảo Trì',icon:'🛠️',amount:65},
{type:'rest',name:'Đài Quan Sát',icon:'🔭'},
prop('Vườn Mây','🌷','violet',240,48),
prop('Ga Trung Tâm','🚉','violet',260,52),
{type:'event',name:'Tin Thành Phố',icon:'✦'},
prop('Khu Nghệ Thuật','🎨','violet',280,56),
prop('Bãi Biển','🏖️','coral',300,60),
{type:'rest',name:'Kỳ Nghỉ',icon:'🌴'},
prop('Phố Công Nghệ','💻','coral',320,64),
{type:'event',name:'Cơ Hội',icon:'✦'},
prop('Tháp Ánh Sáng','🌆','coral',340,68),
{type:'tax',name:'Quỹ Thành Phố',icon:'🧾',amount:80},
prop('Bến Du Thuyền','🛥️','blue',380,76)];
const colors=['#ef765f','#63d4b1','#ffcc70','#ad9af8','#75baff','#e7a6c8'];
const events=[['Trúng thưởng hội chợ',100],['Cổ tức đầu tư',80],['Được hoàn phí',55],['Bảo dưỡng xe',-45],['Đóng góp quỹ cây xanh',-60],['Kinh doanh thuận lợi',120]];
export const err=(message)=>{throw Error(message)};
export function addPlayer(room,name){
 if(room.status!=='lobby')err('Ván đã bắt đầu.');
 if(room.players.length>=6)err('Phòng đã đủ 6 người.');
 name=String(name||'').trim().slice(0,20); if(!name)err('Nhập tên người chơi.');
 const p={id:randomBytes(6).toString('hex'),token:randomBytes(24).toString('hex'),name,cash:1000,pos:0,color:colors.find(c=>!room.players.some(x=>x.color===c))||colors[0],out:false};
 room.players.push(p); if(!room.host)room.host=p.id; log(room,p.name+' vào phòng.'); return p;
}
export const makeRoom=(code)=>({code,status:'lobby',host:null,players:[],estates:{},turn:0,round:1,maxRounds:12,phase:'roll',dice:[],logs:[],winner:null,updated:Date.now(),revision:0});
function log(room,msg){room.logs.unshift({text:msg,time:Date.now()});room.logs=room.logs.slice(0,30);}
function worth(room,p){return p.cash+Object.entries(room.estates).filter(([,e])=>e.owner===p.id).reduce((s,[i,e])=>s+tiles[i].price+e.level*Math.ceil(tiles[i].price/2),0);}
function finish(room){const alive=room.players.filter(p=>!p.out); if(alive.length<=1||room.round>room.maxRounds){room.status='finished';room.winner=[...room.players].sort((a,b)=>Number(a.out)-Number(b.out)||worth(room,b)-worth(room,a))[0]?.id;log(room,'Ván đấu kết thúc!');return true;}return false;}
function charge(room,p,amount,recipient){
 if(p.cash<amount){const owned=Object.entries(room.estates).filter(([,e])=>e.owner===p.id).sort((a,b)=>tiles[b[0]].price-tiles[a[0]].price);for(const [i,e] of owned){if(p.cash>=amount)break;const value=Math.floor((tiles[i].price+e.level*Math.ceil(tiles[i].price/2))/2);p.cash+=value;delete room.estates[i];log(room,p.name+' bán '+tiles[i].name+' lấy '+value+' xu.');}}
 const paid=Math.min(p.cash,amount);p.cash-=paid;if(recipient)recipient.cash+=paid;
 if(paid<amount){p.out=true;for(const [i,e] of Object.entries(room.estates))if(e.owner===p.id)delete room.estates[i];log(room,p.name+' phá sản.');}return paid;
}
function next(room){if(finish(room))return;do{room.turn=(room.turn+1)%room.players.length;if(room.turn===0)room.round++;}while(room.players[room.turn].out);if(finish(room))return;room.phase='roll';room.dice=[];}
export function action(room,p,type,arg,roll=()=>randomInt(1,7)){
 if(type==='start'){if(room.status!=='lobby'||p.id!==room.host)err('Chỉ chủ phòng được bắt đầu.');if(room.players.length<2)err('Cần ít nhất 2 người.');room.status='playing';log(room,'Ván mới bắt đầu!');}
 else if(type==='leave'&&room.status==='lobby'){room.players=room.players.filter(x=>x.id!==p.id);if(room.host===p.id)room.host=room.players[0]?.id||null;log(room,p.name+' rời phòng.');}
 else if(type==='restart'){if(room.status!=='finished'||room.host!==p.id)err('Không thể chơi lại.');room.status='lobby';room.estates={};room.turn=0;room.round=1;room.phase='roll';room.dice=[];room.winner=null;for(const x of room.players){x.cash=1000;x.pos=0;x.out=false;}log(room,'Đã tạo ván mới.');}
 else {
 if(room.status!=='playing'||room.players[room.turn].id!==p.id||p.out)err('Chưa đến lượt của bạn.');
 const t=tiles[p.pos], e=room.estates[p.pos];
 if(type==='roll'){if(room.phase!=='roll')err('Bạn đã đổ xúc xắc.');const a=roll(),b=roll();room.dice=[a,b];const step=a+b;if(p.pos+step>=tiles.length){p.cash+=150;log(room,p.name+' qua quảng trường, nhận 150 xu.');}p.pos=(p.pos+step)%tiles.length;const tile=tiles[p.pos],estate=room.estates[p.pos];log(room,p.name+' đổ '+a+' + '+b+', đến '+tile.name+'.');room.phase='end';
 if(tile.type==='property'){if(!estate){if(p.cash>=tile.price)room.phase='buy';}else if(estate.owner===p.id){if(estate.level<3&&p.cash>=Math.ceil(tile.price/2))room.phase='upgrade';}else{const owner=room.players.find(x=>x.id===estate.owner);const rent=tile.rent*(1+estate.level);const paid=charge(room,p,rent,owner);log(room,p.name+' trả '+paid+' xu tiền thuê cho '+owner.name+'.');}}
 else if(tile.type==='tax'){const paid=charge(room,p,tile.amount);log(room,p.name+' đóng '+paid+' xu phí.');}
 else if(tile.type==='event'){const [msg,n]=events[randomInt(events.length)];if(n>=0)p.cash+=n;else charge(room,p,-n);log(room,p.name+': '+msg+' ('+(n>0?'+':'')+n+' xu).');}
 if(p.out)next(room);
 } else if(type==='buy'){if(room.phase!=='buy'||e||p.cash<t.price)err('Không thể mua ô này.');p.cash-=t.price;room.estates[p.pos]={owner:p.id,level:0};room.phase='end';log(room,p.name+' mua '+t.name+'.');}
 else if(type==='upgrade'){const cost=Math.ceil(t.price/2);if(room.phase!=='upgrade'||!e||e.owner!==p.id||e.level>=3||p.cash<cost)err('Không thể xây thêm.');p.cash-=cost;e.level++;room.phase='end';log(room,p.name+' nâng cấp '+t.name+' lên cấp '+e.level+'.');}
 else if(type==='end'){if(room.phase==='roll')err('Hãy đổ xúc xắc trước.');next(room);}
 else err('Lệnh không hợp lệ.');
 }room.revision++;room.updated=Date.now();
}
export function snapshot(room){return {...room,players:room.players.map(({token,...p})=>({...p,worth:worth(room,p)})),tiles};}
