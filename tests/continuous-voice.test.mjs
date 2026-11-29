import test from 'node:test';
import assert from 'node:assert/strict';
import {VoiceActivity, encodeVoiceWav} from '../src/lib/voice-activity.mjs';
import {ContinuousVoiceSession, VoiceRequestError} from '../src/lib/continuous-voice.mjs';

const frame = (amplitude = 0, length = 320) => new Float32Array(length).fill(amplitude);
const flush = () => new Promise(resolve => setImmediate(resolve));
const deferred = () => { let resolve, reject; const promise = new Promise((a,b) => {resolve=a;reject=b;}); return {promise,resolve,reject}; };
const answer = {transcript:'Mi negocio es una academia.',reply:'¿Qué suelen consultar tus alumnos?',audio:'fixture'};

function setup(request = async () => answer, {open, playError} = {}) {
  let time = 0, id = 0; const timers = new Map(), states = [], results = [], drivers = [], calls = [];
  const tick = ms => { time += ms; for (const [key,timer] of [...timers]) if (timer.at <= time) {timers.delete(key);timer.fn();} };
  const session = new ContinuousVoiceSession({
    now:()=>time, schedule:(fn,ms)=>{timers.set(++id,{at:time+ms,fn});return id;}, unschedule:key=>timers.delete(key),
    onState:value=>states.push(value),onResult:value=>results.push(value),
    request:args=>{calls.push(args);return request(args);},
    createAudio:onEnded=>{
      const driver={enabled:false,closed:false,plays:[],onEnded,
        async open(callback){this.callback=callback;if(open)await open.promise;},
        setListening(value){this.enabled=value;},
        play(audio,signal){const played=deferred();this.plays.push({audio,signal,played});if(playError)return Promise.reject(playError);signal.addEventListener('abort',()=>played.reject(new DOMException('Cancelled','AbortError')),{once:true});return played.promise;},
        stopPlayback(){},close(){this.closed=true;this.enabled=false;},
        emit(samples){this.callback(samples,16000);},
      };drivers.push(driver);return driver;
    },
  });
  const feed = (ms, amplitude) => {for(let i=0;i<ms/20;i++)drivers.at(-1).emit(frame(amplitude));};
  const utterance = () => {feed(400,.05);feed(1100,0);};
  const start = async () => {await session.start({voice:'es-ES'});tick(300);};
  return {session,states,results,drivers,calls,timers,tick,feed,utterance,start};
}

test('silence and brief isolated clicks never produce a model request',async()=>{
  const h=setup();await h.start();h.feed(30_000,0);h.feed(40,.1);h.feed(2_000,0);
  assert.equal(h.calls.length,0);assert.equal(h.session.phase,'listening');h.session.destroy();
});

test('a short pause inside speech stays within one turn and the next turn waits for playback',async()=>{
  const h=setup();await h.start();h.feed(400,.05);h.feed(500,0);h.feed(300,.05);h.feed(1100,0);
  assert.equal(h.calls.length,1);assert.equal(h.drivers[0].enabled,false);await flush();
  assert.equal(h.session.phase,'speaking');h.utterance();assert.equal(h.calls.length,1);
  h.drivers[0].plays[0].played.resolve();await flush();assert.equal(h.session.phase,'resuming');
  assert.equal(h.drivers[0].enabled,false);h.tick(300);assert.equal(h.drivers[0].enabled,true);
  h.utterance();await flush();assert.equal(h.calls.length,2);
  assert.deepEqual(h.calls[1].messages,[{role:'user',content:answer.transcript},{role:'assistant',content:answer.reply}]);
  assert.equal(h.results.length,2);h.session.destroy();
});

test('sustained speech is bounded to one request without overlapping capture',async()=>{
  const pending=deferred();const h=setup(()=>pending.promise);await h.start();h.feed(21_000,.05);
  assert.equal(h.calls.length,1);assert.equal(h.session.phase,'thinking');assert.ok(h.calls[0].audio.size<2_000_000);
  h.feed(4_000,.05);assert.equal(h.calls.length,1);h.session.destroy();pending.resolve(answer);await flush();
});

test('pause during inference aborts the request and discards a late result',async()=>{
  const pending=deferred();const h=setup(()=>pending.promise);await h.start();h.utterance();h.session.pause();
  assert.equal(h.calls[0].signal.aborted,true);assert.equal(h.drivers[0].closed,true);pending.resolve(answer);await flush();
  assert.equal(h.results.length,0);assert.equal(h.session.phase,'paused');assert.equal(h.timers.size,0);
});

test('closing while permission is pending releases a late microphone and never listens',async()=>{
  const permission=deferred();const h=setup(undefined,{open:permission});const starting=h.session.start({voice:'es-ES'});
  h.session.destroy();permission.resolve();await starting;h.tick(1000);
  assert.equal(h.drivers[0].closed,true);assert.equal(h.drivers[0].enabled,false);assert.equal(h.calls.length,0);
});

test('double activation never opens two microphone permission requests',async()=>{
  const permission=deferred();const h=setup(undefined,{open:permission});const first=h.session.start({voice:'es-ES'});
  await h.session.start({voice:'es-ES'});assert.equal(h.drivers.length,1);permission.resolve();await first;h.session.destroy();
});

test('interrupting playback reuses the live input and accepts the next spoken turn',async()=>{
  const h=setup();await h.start();h.utterance();await flush();const playing=h.drivers[0].plays[0];
  h.session.interrupt();await flush();h.tick(300);
  assert.equal(playing.signal.aborted,true);assert.equal(h.session.phase,'listening');assert.equal(h.drivers.length,1);
  h.utterance();await flush();assert.equal(h.calls.length,2);h.session.destroy();
});

test('silence rejected by Whisper resumes automatically but repeated failures pause',async()=>{
  const h=setup(async()=>{throw new VoiceRequestError('No usable speech',422);});await h.start();
  for(let i=0;i<3;i++){h.utterance();await flush();if(i<2)h.tick(300);}
  assert.equal(h.session.phase,'error');assert.equal(h.session.active,false);assert.equal(h.results.length,0);assert.equal(h.drivers[0].closed,true);
});

test('backend and playback errors stop the input instead of inventing a response',async()=>{
  for(const options of [{request:async()=>{throw new VoiceRequestError('Motor ocupado',429);}}, {playError:Error('Sonido suspendido')}]){
    const h=setup(options.request,{playError:options.playError});await h.start();h.utterance();await flush();
    assert.equal(h.session.phase,'error');assert.equal(h.session.active,false);assert.equal(h.drivers[0].closed,true);h.session.destroy();
  }
});

test('losing the device stops the session, and restarting uses the supplied chat history',async()=>{
  const h=setup();await h.start();h.drivers[0].onEnded();assert.equal(h.session.phase,'error');assert.equal(h.drivers[0].closed,true);
  const history=[{role:'user',content:'Mi código ficticio es AZUL.'}];await h.session.start({voice:'es-ES',messages:history});h.tick(300);h.utterance();await flush();
  assert.deepEqual(h.calls[0].messages,history);h.session.destroy();
});

test('WAV encoder handles high-rate microphones, bounds payloads and preserves mono PCM',async()=>{
  const samples=new Float32Array(96_000).fill(.25);const wav=encodeVoiceWav([samples],96_000);
  const bytes=await wav.arrayBuffer();const view=new DataView(bytes);const text=at=>String.fromCharCode(...new Uint8Array(bytes,at,4));
  assert.equal(text(0),'RIFF');assert.equal(text(8),'WAVE');assert.equal(view.getUint16(22,true),1);assert.equal(view.getUint32(24,true),16000);
  assert.equal(view.getUint32(40,true),32000);assert.ok(Math.abs(view.getInt16(44,true)-8192)<=1);
  assert.throws(()=>encodeVoiceWav([new Float32Array(23*16000)],16000),/larga/);
});

test('endpointing tolerates quiet speech above the adaptive floor and discards too-short noise',()=>{
  const vad=new VoiceActivity();let events=[];for(let i=0;i<3;i++)events.push(vad.push(frame(.04),16000).event);
  assert.ok(!events.includes('start'));for(let i=0;i<60;i++)events.push(vad.push(frame(0),16000).event);assert.ok(!events.includes('end'));
  vad.reset();events=[];for(let i=0;i<12;i++)events.push(vad.push(frame(.016),16000).event);for(let i=0;i<55;i++)events.push(vad.push(frame(0),16000).event);
  assert.ok(events.includes('start'));assert.ok(events.includes('end'));
});
