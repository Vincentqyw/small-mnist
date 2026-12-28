const http=require('http'),fs=require('fs'),path=require('path');
const root=__dirname;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'};
http.createServer((req,res)=>{
  let p=decodeURIComponent(req.url.split('?')[0]);
  let f=path.join(root,path.normalize(p));
  if(!f.startsWith(root)||p==='/'||!fs.existsSync(f)||fs.statSync(f).isDirectory()||['server.js','package.json'].includes(path.basename(f))) f=path.join(root,'index.html');
  res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});
  fs.createReadStream(f).pipe(res);
}).listen(process.env.PORT||8080);
