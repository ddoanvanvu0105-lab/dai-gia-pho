import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {randomInt} from 'node:crypto';
import {makeRoom,addPlayer,action,snapshot} from './game.mjs';
const rooms=new Map(), root=new URL('./public/',import.meta.url);
const files={'/':'index.html','/index.html':'index.html','/style.css':'style.css','/app.js':'app.js','/discord-sdk.js':'discord-sdk.js'};
const mime={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8'};
const clientId=process.env.DISCORD_CLIENT_ID||'1583504206260863159';
function json(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));}
async function body(req){let s='';for await(const c of req){s+=c;if(s.length>4096)throw Error('Yêu cầu quá lớn.');}return JSON.parse(s||'{}');}
function auth(req,room){return room.players.find(p=>p.token===req.headers.authorization?.replace(/^Bearer /,''));}
const hits=new Map();
function rate(req){const ip=req.headers['cf-connecting-ip']||req.socket.remoteAddress;const now=Date.now();let r=hits.get(ip);if(!r||now-r.t>60000){r={t:now,n:0};hits.set(ip,r);}return ++r.n<=180;}
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://local');const path=url.pathname;
 try{
 if(path==='/health')return json(res,200,{ok:true});
 if(path==='/api/config')return json(res,200,{clientId});
 if(path.startsWith('/api/')){
 if(req.method==='POST'&&!rate(req))return json(res,429,{error:'Chờ một chút rồi thử lại.'});
 if(req.method==='POST'&&path==='/api/create'){
 const b=await body(req);if(rooms.size>=300)throw Error('Máy chủ đã đầy. Thử lại sau.');
 let code;do{code=Array.from({length:6},()=> 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[randomInt(32)]).join('');}while(rooms.has(code));
 const room=makeRoom(code);const p=addPlayer(room,b.name);rooms.set(code,room);return json(res,200,{token:p.token,you:p.id,room:snapshot(room)});
 }
 const match=path.match(/^\/api\/rooms\/([A-Z2-9]{6})(?:\/(join|action))?$/);
 if(!match)return json(res,404,{error:'Không tìm thấy đường dẫn.'});
 const room=rooms.get(match[1]);if(!room)return json(res,404,{error:'Phòng không tồn tại hoặc đã hết hạn.'});
 if(req.method==='POST'&&match[2]==='join'){const b=await body(req);const p=addPlayer(room,b.name);room.revision++;room.updated=Date.now();return json(res,200,{token:p.token,you:p.id,room:snapshot(room)});}
 const p=auth(req,room);if(!p)return json(res,403,{error:'Phiên chơi không hợp lệ.'});
 if(req.method==='GET'&&!match[2])return json(res,200,{you:p.id,room:snapshot(room)});
 if(req.method==='POST'&&match[2]==='action'){const b=await body(req);if(!Number.isInteger(b.revision)||b.revision!==room.revision)return json(res,409,{error:'Ván đã thay đổi, hãy thử lại.',room:snapshot(room),you:p.id});action(room,p,b.type,b.arg);if(!room.players.length)rooms.delete(room.code);return json(res,200,{you:p.id,room:snapshot(room)});}
 return json(res,405,{error:'Phương thức không hợp lệ.'});
 }
 if(req.method!=='GET'||!files[path])return json(res,404,{error:'Không tìm thấy.'});
 const file=files[path];const data=await readFile(new URL(file,root));
 // Do not set X-Frame-Options; Discord Activities run in an iframe.
 res.writeHead(200,{'Content-Type':mime[file.split('.').pop()],'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
 res.end(data);
 }catch(e){json(res,400,{error:e.code==='ENOENT'?'Tài nguyên chưa được build.':String(e.message||'Lỗi máy chủ')});}
});
setInterval(()=>{let now=Date.now();for(const [code,r] of rooms)if(now-r.updated>3*3600000)rooms.delete(code);for(const [ip,r] of hits)if(now-r.t>60000)hits.delete(ip);},60000).unref();
server.listen(Number(process.env.PORT)||3000,'0.0.0.0',()=>console.log('Đại Gia Phố đang chạy'));
