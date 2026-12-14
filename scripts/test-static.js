import {spawn} from 'node:child_process';
import {server} from './serve-static.js';
await new Promise(resolve=>server.listen(5180,'127.0.0.1',resolve));
try{
 const test=spawn(process.execPath,['tests/static-browser.js'],{stdio:'inherit',windowsHide:true});
 process.exitCode=await new Promise(resolve=>test.on('exit',code=>resolve(code??1)));
}finally{await new Promise(resolve=>server.close(resolve))}
