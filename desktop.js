const {app,BrowserWindow}=require('electron');
const {spawn}=require('child_process');
const path=require('path');
const http=require('http');
let server,win;
function waitForServer(tries=40){return new Promise((resolve,reject)=>{const check=()=>{const req=http.get('http://127.0.0.1:3000/api/health',r=>{r.resume();if(r.statusCode===200)resolve();else retry()});req.on('error',retry);req.setTimeout(700,()=>req.destroy());function retry(){if(--tries<=0)reject(new Error('GAMOVEX server did not start'));else setTimeout(check,300)}};check()})}
async function createWindow(){win=new BrowserWindow({width:1280,height:820,minWidth:360,minHeight:600,autoHideMenuBar:true,webPreferences:{contextIsolation:true,nodeIntegration:false}});await win.loadURL('http://127.0.0.1:3000');}
app.whenReady().then(async()=>{server=spawn(process.execPath,[path.join(__dirname,'server.js')],{stdio:'inherit',env:{...process.env,PORT:'3000',ELECTRON_RUN_AS_NODE:'1',DB_PATH:path.join(app.getPath('userData'),'db.json')}});try{await waitForServer();await createWindow()}catch(e){console.error(e);app.quit()}});
app.on('window-all-closed',()=>{if(server)server.kill();if(process.platform!=='darwin')app.quit()});
app.on('before-quit',()=>{if(server)server.kill()});
