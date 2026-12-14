import {launch} from './browser.mjs';
const b=await launch();
try{
 const p=await b.newPage();
 await p.goto('http://127.0.0.1:8765/');
 await p.waitForSelector('video');
 console.log('cards',await p.locator('video').count());
 await p.fill('#q','32-icon-pop');
 await p.locator('video').first().scrollIntoViewIfNeeded();
 console.log('filtered',await p.locator('video').count());
 console.log('media',await p.locator('video').first().evaluate(v=>({ready:v.readyState,error:v.error?.message,mp4:v.canPlayType('video/mp4; codecs="avc1.42E01E"')})));
}finally{await b.close()}
