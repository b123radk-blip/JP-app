// node --test scripts/test/card-pipeline.test.mjs (Node 22+, Git and npm). No live GPU, server or network.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync, mkdtempSync, mkdirSync, rmSync, cpSync, existsSync, chmodSync} from 'node:fs';
import {execFileSync, spawnSync} from 'node:child_process';
import {join, dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {schedule,dependencyOK,validScores,taskFile,blindPatterns} from '../lib/queue-policy.mjs';
import {goalShapes,layoutShapes,probeProblem} from '../lib/plan-shapes.mjs';
import {goalChecker} from '../lib/goals.mjs';
import {lintObjects} from '../lib/object-lint.mjs';
import {planRules} from '../lib/plan-rules.mjs';
import {launchSpec} from '../lib/launch-local.mjs';
import {probeEvidence} from '../lib/object-review-io.mjs';
import {verdict,best,usable, passable,easeBig} from '../lib/object-rounds.mjs';
import {viewsNamed} from '../lib/object-views.mjs';
import {installEdgeMeasure} from '../lib/inspect-page.mjs';

const task = (name,text='',report=false,loop='') => ({name,text,report,loop});
const ok='## Outcome: OBJECT DONE (round 2) (3.1 min, 0 Opus calls)\r\n';
const wait=task('a.md','Wait: x.md\r\n'), obj=task('x.md','Task: object\r\n'), last=task('b.md','Wait: all');
test('same pass, CRLF, then drain barrier',()=>{
  assert.equal(schedule([wait,last,obj]).next,'x.md');
  const done={...obj,report:true,loop:ok};
  assert.equal(schedule([wait,last,done]).next,'a.md');
  assert.equal(schedule([{...wait,report:true},last,done]).next,'b.md');
});
test('partial report, ambiguous, failed, blind or missing object cannot unlock build',()=>{
  for(const loop of ['',ok+'unfinished',ok.replace('OBJECT DONE','NOT DONE'),ok.replace('(round 2)','(round 2) (blind broken)'),'## Outcome: APPROVED by local']) {
    const done={...obj,report:true,loop};
    assert.equal(schedule([wait,last,done]).next,undefined);
    assert.equal(schedule([wait,last,done,task('z.md')]).next,'z.md');
  }
  assert.equal(schedule([wait]).next,undefined);
});
test('cycle and self-dependency do not spin',()=>{
  assert.equal(schedule([wait,task('x.md','Wait: a.md')]).waiting.length,2);
  assert.equal(schedule([task('x.md','Wait: x.md')]).next,undefined);
});
test('probe batch requires all and nonzero',()=>{
  for(const counts of ['0 of 0','1 of 2']) assert.ok(!dependencyOK('Task: probe','## Outcome: PROBED: '+counts+' PASS'));
  assert.ok(dependencyOK('Task: probe','## Outcome: PROBED: 2 of 2 PASS'));
});
test('unicode task names accepted, invalid regex diagnosed, reserved names excluded',()=>{
  assert.ok(taskFile('012-覚える.md')); for(const n of ['con.md','../x.md','C:/file.md']) assert.ok(!taskFile(n));
  assert.throws(()=>blindPatterns('Blind: ['));
});
test('one judge row per idea and bounded integer scores',()=>{
  const ideas=[{n:1},{n:2},{n:3}], rows=ideas.map(({n})=>({idea:n,sense:2,instant:2,life:1,new:1,story:3}));
  assert.ok(validScores(rows,ideas));
  for(const r of [null,{},rows.slice(1),[...rows.slice(0,2),rows[0]],[...rows.slice(0,2),null]]) assert.ok(!validScores(r,ideas));
  rows[2].sense=4; assert.ok(!validScores(rows,ideas));
  assert.ok(planRules('no ideas',[],[]).some(r=>r.rule==='ideas'));
});
const q={goal:'which',probe:'Which?',choices:['a','b'],answer:'a',t:2};
test('scalar probe time valid, broken times, ambiguous choices and empty arrays rejected',()=>{
  assert.deepEqual(goalShapes([q]),[]);
  for(const t of [[],[1,2,3,4,5],null,'2',[-1],[[2]]]) assert.ok(probeProblem({...q,t}));
  assert.ok(probeProblem({...q,choices:['a','A.']}));
  assert.ok(probeProblem({...q,accept:['b']}));
  assert.ok(goalShapes([{goal:'prop',big:'bag',min:8,t:2}]).length);
});
test('151 alias and duplicate labels cannot give an unmeasured pass',()=>{
  const g={goal:'head',offset:'head',from:'hips',component:'x',range:[0,1]};
  assert.ok(goalShapes([g]).length);
  assert.deepEqual(goalShapes([{goal:'head',offset:'head',from:'hips',x:[0,1]}]),[]);
  assert.ok(goalShapes([q,q]).length);
});
test('type-specific dimensions, ranges, direction and nested arrays',()=>{
  for(const g of [{strokes:'tool',len:2},{offset:'x',from:'a',x:[]},{touches:'x'},{moves:'x',dir:'north'},{clear:'x',except:'fist'},{big:'x',min:8,sees:'x'}])
    assert.ok(goalShapes([{goal:'g',...g}]).length);
  assert.deepEqual(goalShapes([{goal:'rain',spread:'rain',x:0.3}]),[]);
  for(const a of [{clips:[]},{hands:3},{keys:[]},{worn:{by:'a',t:[1,2]}},{box:[]},{bows:[null]},{looks:{}},{model:1},{pivot:'left'}])
    assert.ok(layoutShapes({things:[{name:'人',...a}]}).length,JSON.stringify(a));
});
test('minimum visible area is measured before rounding and records worst time',()=>{
  const c=goalChecker([{goal:'size',big:'bag',min:8}]);
  for(const [dt,seenPx] of [[0,90],[1,80]]) c.note({hidden:[{watch:'bag',area:9,seenPx,glyphPx:1000}]},dt);
  assert.match(c.lines(()=>'',1).join(' '),/minimum at t\+1.*80\/1000/);
  c.note({hidden:[{watch:'bag',area:8,seenPx:77,glyphPx:1000}]},2);
  assert.equal(c.failed(),1);
});
test('count without an explicit bound needs at least one match',()=>{
  const c=goalChecker([{goal:'flock',count:'bird',near:[0,0,0]}]);
  c.note({items:[]},0);assert.equal(c.failed(),1);
});
test('bad object text and nested probes are lint findings',()=>{
  for(const bad of [{details:1},{probes:[null]},{mustHave:[1,2,3]},{library:'false'}]) {
    const o={library:false,name:'toy',what:'a toy made from a big round box',tell:'round face',mustHave:['one box','two discs','one bar'],...bad};
    assert.ok(lintObjects([o],{things:[]}).some(x=>x.level==='error'));
  }
});
test('picture evidence needs all labels and completed votes',()=>{
  const run={code:0,out:'## Picture questions: 1 of 1 PASS\n  PASS which: all choices'};
  assert.equal(probeEvidence(run,[q]),null);
  for(const r of [{...run,code:1},{...run,timedOut:true},{...run,out:run.out.replace('which','other')}]) assert.ok(probeEvidence(r,[q]));
});
test('Windows JS paths and arguments with spaces stay separate',()=>{
  const args=['--session-dir','path a/漢','@task file'];
  const file='C:\\User Files\\cli.js';
  assert.deepEqual(launchSpec('pi',args,true,{PI_JS:file}),[process.execPath,[file,...args]]);
  assert.deepEqual(launchSpec('node.exe',args,true,{}),['node.exe',args]);
});
test('synthetic edge statistics ignore image borders and missing alpha',()=>{
  installEdgeMeasure(); const buf=Buffer.alloc(4*100,255), mask=Buffer.alloc(100);
  for(let i=0;i<100;i++) if(i%10>=2 && i%10<8 && i>=20 && i<80) {mask[i]=1;buf[i*4]=0;}
  assert.deepEqual(globalThis.jpEdge(mask,buf,10),{median:255,pairs:24});
  buf.fill(255); assert.equal(globalThis.jpEdge(mask,buf,10).median,0);
  buf.fill(0); assert.equal(globalThis.jpEdge(mask,buf,10),null);
  delete globalThis.jpEdge;
});
test('pi hook blocks a named sibling before a read or shell tool',async()=>{
  const source=readFileSync('scripts/pi/jp-tools.ts','utf8');
  const extension=(await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))).default;
  const hooks=[], hook=e=>hooks.map(h=>h(e)).find(Boolean);
  process.env.JP_BLIND='["objects/other"]';
  try {extension({registerTool(){},on(name,fn){if(name==='tool_call')hooks.push(fn);}});} finally {delete process.env.JP_BLIND;}
  assert.ok(hook({input:{path:'objects\\OTHER.js'}}).block);
  assert.ok(hook({input:{command:'cat objects/other.js'}}).block);
  assert.equal(hook({input:{path:'objects/own.js'}}),undefined);
  const run=(toolName,input)=>{hook({toolName,input});return input.timeout;};
  assert.equal(run('bash',{command:'x'}),240);assert.equal(run('bash',{command:'x',timeout:9999}),240);assert.equal(run('bash',{command:'x',timeout:30}),30);assert.equal(run('read',{path:'x'}),undefined);
});
function temp(t) {
  const root=mkdtempSync(join(tmpdir(),'jp test '));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  return root;
}
test('invalid JSON, wrong root and bad probes fail before Chromium',t=>{
  const file=join(temp(t),'bad.json');
  for (const v of ['{','{}','null','[null]']) {
    writeFileSync(file,v);
    for(const name of ['seat','motion','inspect','probe']){
      const r=spawnSync(process.execPath,['scripts/'+name+'.mjs','demo',name==='probe'?'--probes':'--goals',file],{encoding:'utf8'});
      assert.equal(r.status,2,r.stderr);assert.match(r.stdout+r.stderr,/SHAPE/);
    }
  }
});
test('lint catches disjoint windows and malformed optional objects',t=>{
  const dir=temp(t), plan=join(dir,'plan.md');
  const write=(n,v)=>writeFileSync(join(dir,n+'.json'),JSON.stringify(v));
  writeFileSync(plan,'Card: demo\r\n');write('layout',{type:'blockout',loop:8,things:[{name:'desk',object:'desk',at:[1,0,0]}]});
  write('goals',[{goal:'size',big:'desk',min:8,t:[1,2]},{goal:'seen',sees:'desk',min:60,t:[2,3]}]);
  for(const value of [[{name:'desk',library:true}],null]) {
    write('objects',value);
    const r=spawnSync(process.execPath,['scripts/plan-lint.mjs',plan],{encoding:'utf8'});
    assert.equal(r.status,1); assert.match(r.stdout,value?/together for 0.5/:/not a list/);
  }
});

// Full --once watcher with isolated Git origin. Replace the GPU, renderers and pi with
// deterministic fixtures. Keep real scheduling, child processes, git, guards and evidence parsing.
function worker(t,mode='ok') {
  const root=temp(t), cwd=join(root,'repo'), remote=join(root,'origin.git');
  mkdirSync(cwd);
  const file=p=>join(cwd,p);
  const write=(p,data)=>{mkdirSync(dirname(file(p)),{recursive:true});writeFileSync(file(p),data);};
  const read=p=>readFileSync(file(p),'utf8');
  const git=(...args)=>execFileSync('git',args,{cwd,encoding:'utf8',stdio:'pipe'});
  git('init','-q','--bare',remote);git('init','-q','-b','worker');
  git('config','user.name','Test');git('config','user.email','test@example.invalid');
  git('config','commit.gpgsign','false');git('config','core.autocrlf','false');
  git('remote','add','origin',remote);
  cpSync('scripts',file('scripts'),{recursive:true,filter:p=>!p.includes('node_modules')});
  write('.gitignore','.cache/\n');
  write('package.json',JSON.stringify({scripts:{test:'node -e "process.exit(0)"'}}));
  write('src/effects/pieces/objects/index.js','export const OBJECTS = {};\n');
  write('src/effects/pieces/objects/library.json','{}');
  write('content/cards/demo.json','{"effect":{}}');
  write('plans/qwen/queue/a.md','Task: plan\r\nCard: demo\r\nModel: basalt\r\nBuild model: basalt-mix\r\nBuild: b.md\r\n'+(mode==='given'?'Idea: idea 3 happens\r\nIdea: idea 8 happens\r\nIdea: idea 9 happens\r\n':'')+'Out: p/plan.md, p/layout.json, p/goals.json, p/objects.json\r\n');
  const fake=file('fixture.mjs');
  write('fixture.mjs',`#!/usr/bin/env node
import fs from 'node:fs';
const log=x=>fs.appendFileSync('.cache/calls',x+'\\n');
const p=fs.readFileSync(process.argv.find(x=>x.startsWith('@')).slice(1),'utf8');
if(p.includes('stage one idea')) {
 const f=/the file (\\S+?\\.json)/.exec(p)[1], idea=/The idea: (.*)/.exec(p)[1]; log('rough'); fs.mkdirSync('p',{recursive:true});
 fs.writeFileSync(f,JSON.stringify({type:'blockout',payoff:5,idea,again:p.includes('An earlier staging'),things:[]}));
} else if(p.includes('Do ONLY this now')) {
 log('ideas'); const again=p.includes('none says the word'); fs.mkdirSync('p',{recursive:true});
 fs.writeFileSync('p/plan.md','## Ideas\\n'+[1,2,3,4].map(n=>n+'. '+(again?'New idea ':'Idea ')+n+' happens. Scores: instant 0, story 0, life 0, new 0, sense 0 = 0').join('\\n')+'\\n\\n**Pick: idea 1**\\n');
} else if(p.includes('You judge ideas')) {
 log('judge'); console.log(JSON.stringify({scores:[1,2,3,4].map(n=>({idea:n,instant:2,story:2,life:2,new:n===3?3:2,sense:2,why:'w'}))}));
} else if(p.includes('you are the planner')) {
 fs.writeFileSync('.cache/planner.md',p);
 log('plan');
 if(process.env.MODE==='offline'){console.log('ECONNREFUSED');process.exit(1);}
 fs.mkdirSync('p',{recursive:true});
 fs.writeFileSync('p/plan.md','Card: demo\\nReviewer: opus\\nModel: bogus\\n');
 fs.writeFileSync('p/layout.json','{"type":"blockout","things":[{"name":"crate","object":"crate","box":[1,1,1]}]}');
 fs.writeFileSync('p/goals.json',JSON.stringify([${JSON.stringify(q)}]));
 fs.writeFileSync('p/objects.json','[{"name":"crate","size":[1,1,1],"what":"A crate","probes":[{"goal":"which","probe":"Which?","choices":["a","b"],"answer":"a"}'+(/^(detail|above|worse)$/.test(process.env.MODE)?',{"goal":"grooves","probe":"Grooves?","choices":["yes","no"],"answer":"yes","kind":"tell"}':'')+']}]');
} else if(p.includes('You make ONE object') || p.includes('Next round of the object')) {
 log('object');fs.writeFileSync('src/effects/pieces/objects/crate.js','// made '+fs.readFileSync('.cache/calls','utf8').split('object').length);
 fs.writeFileSync('scripts/lib/plan-shapes.mjs','// model edit');
} else if(p.includes('You are the reviewer')) {
 log('review'); console.log('{"decision":"approve","summary":"Scene reads.","fixes":[]}');
} else {log('build');}
`);
  chmodSync(fake,0o755);
  const emit=(name,line)=>write('scripts/'+name+'.mjs','console.log('+JSON.stringify(line)+');');
  emit('plan-lint','plan-lint: 0 errors, 0 warnings');
  write('scripts/plan-check.mjs',`if(process.argv.includes('--require-objects')){
    (await import('node:fs')).appendFileSync('.cache/calls','replay\\n');
    if(process.env.MODE==='gone'){console.log('FAIL missing registered object, refusing a placeholder replay');process.exit(2);}
    if(process.env.MODE==='small'){console.log('## Goals the layout can check: 0 of 1 PASS\\n  FAIL real crate too small');process.exit(1);}
  }
  if(process.env.MODE==='nudge' && !(await import('node:fs')).existsSync('p/nudged')){console.log('## Goals the layout can check: 0 of 1 PASS\\n  FAIL crate shows big: 9%');process.exit(1);}
  console.log('## Goals the layout can check: 1 of 1 PASS');`);
  write('scripts/object-verify.mjs',`if(!process.argv.includes('--lint') && process.env.MODE==='failed'){
    console.log('FIX plain: broken');process.exit(1);
  } console.log('VERIFY COMPLETE: done');`);
  write('scripts/describe-object.mjs',`if(process.env.MODE==='odd'){console.log('## Describe it: FAIL (a fresh model described the five views without the brief: "a crate")\\n  FAIL has what a real one doesn\\'t: a fin\\n  FAIL missing: the lid');process.exit(1);} console.log('## Describe it: PASS');`);
  emit('inspect','## Goals: 0 of 0 PASS');
  emit('motion','## Motion goals: 1 of 1 PASS\n  PASS moves smoothly: ok');
  emit('scene-lint','## Code check: 0 errors');
  emit('qtool','restored');
  write('scripts/guess.mjs',`const fs=await import('node:fs'), mode=process.env.MODE;
    if(process.argv.includes('--ideas')){ const again=fs.readFileSync('p/plan.md','utf8').includes('New idea');
      console.log('## What does it teach? READS\\n\\n'+[1,2,3,4].map(n=>again&&n!==1?'  GUESSED idea '+n+': said "a crate" first':'  LOST idea '+n+(n===1?' (your pick)':'')+': reads as "a bus"').join('\\n'));process.exit(1); }
    const lay=process.argv[process.argv.indexOf('--layout')+1]; if(process.argv.includes('--layout')&&/rough-/.test(lay)){
      const ok=mode==='ideas'||mode==='given'?/idea [34] /.test(JSON.parse(fs.readFileSync(lay)).idea):mode==='repair'?JSON.parse(fs.readFileSync(lay)).again:false;
      console.log('## What does it teach? '+(ok?'READS':'LOST')+' (x)\\n\\n  '+(ok?'GUESSED the rough scene: said "a crate" first':'LOST the rough scene: reads as "a bus" (guesses: "a bus")'));process.exit(ok?0:1); }
    if(mode==='lucky'&&!process.argv.includes('--layout')){const n=fs.readFileSync('.cache/calls','utf8').split('guess').length;fs.appendFileSync('.cache/calls','guess\\n');console.log('## What does it teach? READS (x)\\n\\n  '+(n%2?'GUESSED the scene: said "a crate" first':'PICKED the scene: chose it'));process.exit(0);}
    const lost=mode==='reads'&&!process.argv.includes('--layout')||mode==='roughlost'&&process.argv.includes('--layout');
    console.log('## What does it teach? '+(lost?'LOST':'READS')+' (x)\\n\\n  '+(lost?'LOST the scene: reads as "a bus" (guesses: "a bus")':'GUESSED the scene: said "a crate" first'));process.exit(lost?1:0);`);
  write('scripts/compare-scenes.mjs',`(await import('node:fs')).appendFileSync('.cache/calls','compare\\n');console.log('SECOND: clearer');`);
  write('scripts/nudge.mjs',`(await import('node:fs')).writeFileSync('p/nudged','x');console.log('All pass: 1 of 1\\nMoved: crate x -0.042u');`);
  write('scripts/probe.mjs',`if(process.argv.includes('--goals') && process.env.MODE==='drop'){
    console.log('ERROR: the model server is not answering');process.exit(2);
  }
  const at=process.argv.indexOf('--probes'), mode=process.env.MODE;
  if(at>0 && /^(detail|above|worse)$/.test(mode)){
    const fs=await import('node:fs'), six=process.argv.includes('--six');
    const first=/made 2$/.test(fs.readFileSync('src/effects/pieces/objects/crate.js','utf8'));
    const rows=JSON.parse(fs.readFileSync(process.argv[at+1],'utf8')).map(p=>[p.goal,p.goal==='which'?(mode!=='worse'||first):(mode==='above'&&six)]);
    const n=rows.filter(x=>x[1]).length;
    console.log('## Picture questions: '+n+' of '+rows.length+' PASS');
    for(const [g,ok] of rows) console.log(ok?'  PASS '+g+': answered "yes" "view 5 shows it"':'  FAIL '+g+': asked "?" with the word hidden, the model said "no"; wanted "yes" (look at x.png: y, then run probe again)');
    process.exit(n===rows.length?0:1);
  } console.log('## Picture questions: 1 of 1 PASS\\n  PASS which: a');`);
  git('add','.');git('commit','-qm','fixture');git('push','-qu','origin','worker');
  const run=(...more)=>spawnSync(process.execPath,['scripts/qwen-watch.mjs','--once','--no-review','--reviewer','local','--model','basalt',...more,'--agents','1'],{
    cwd,timeout:45000,encoding:'utf8',env:{...process.env,PI_ARGS:'',PI_CMD:fake,PI_JS:fake,MODE:mode,QWEN_BRANCH:'worker',QWEN_AGENTS_DIR:join(root,'agents'),...(mode==='nudge'?{}:{QWEN_PLAN_ONE_ROUND:'1'}),...(/^(ideas|repair|hopeless|given)$/.test(mode)?{}:{QWEN_NO_IDEA_STAGE:'1'}),npm_config_offline:'true'}});
  return {run,read,write,git,has:p=>existsSync(file(p))};
}
for(const [mode,expected] of [['nudge','plan build object replay build review'],['detail','plan object object replay build review'],['above','plan object replay build review'],['worse','plan object object object replay build review'],['ok','plan object replay build review'],['failed','plan object object object'],['small','plan object replay build review'],['gone','plan object replay'],['odd','plan object object replay build review'],['drop','plan object replay build'],['offline','plan']]) {
  test('watcher fixture '+mode,t=>{
    const w=worker(t,mode), r=w.run(), output=r.stdout+r.stderr;
    assert.equal(r.status,0,output);
    assert.equal(w.read('.cache/calls').trim().split(/\r?\n/).join(' '),expected,output);
    assert.equal(w.git('status','--porcelain'),'',output);
    assert.ok(!w.has('.git/qwen-active.json'));
    if(mode==='offline'){assert.ok(!w.has('plans/qwen/done/a.md'));return;}
    assert.ok(w.read('scripts/lib/plan-shapes.mjs').includes('goalShapes'));
    assert.match(w.read('plans/qwen/queue/b.md'),/Model: basalt-mix/);
    assert.match(w.read('plans/qwen/queue/b.md'),/Reviewer: local/);
    if(mode==='failed'){
      assert.ok(!w.has('plans/qwen/done/b.md'));
      assert.doesNotMatch(w.read('src/effects/pieces/objects/index.js'),/crate/);
      assert.match(output,/failed or unverified/);
      assert.equal(w.run().status,0);
      assert.equal(w.read('.cache/calls').trim().split(/\r?\n/).length,4);
    }else{
      const loop=w.read('plans/qwen/loop/b.md');
      assert.match(loop,/^(ok|detail|above|worse|small|odd|nudge)$/.test(mode)?/## Outcome: APPROVED by local/:/## Outcome: NOT DONE/);
      const b=w.read('plans/qwen/queue/b.md'), obj=()=>w.read('plans/qwen/loop/b-obj-crate.md');
      if(mode==='detail'){assert.match(obj(),/OBJECT DONE \(round 2\) \(went ahead, 1 part not clear/);assert.match(b,/"grooves" is not right/);}
      if(mode==='small') assert.match(b,/Notes from the real objects[\s\S]*real crate too small/);
      if(mode==='nudge'){const a=w.read('plans/qwen/loop/a.md');assert.match(a,/Auto-nudge: All pass/);assert.match(a,/Round 2: Qwen fixes 1 problem/);assert.match(a,/PLANNED/);}
      if(mode==='ok') assert.match(loop,/GUESSED the scene/);
      if(mode==='gone') assert.match(loop,/could not be measured/);
      if(mode==='odd') assert.match(b,/has what a real one doesn't: a fin/);
      if(mode==='above'){assert.match(obj(),/OBJECT DONE \(round 1\) \(\d/);assert.match(b,/only from above/);}
      if(mode==='worse'){assert.match(obj(),/kept round 1's version/);assert.match(obj(),/OBJECT DONE \(round 1\) \(went/);assert.equal(w.read('src/effects/pieces/objects/crate.js'),'// made 2');}
      if(mode==='ok') assert.doesNotMatch(b,/Notes from/);
      if(mode==='drop') assert.match(loop,/server interrupted/);
    }
  });
}
test('ideas come first: none says the word, so new ones; the best three are staged, the tie compared, the winner planned',t=>{
  const w=worker(t,'ideas'), r=w.run(), out=r.stdout+r.stderr;
  assert.equal(w.read('.cache/calls').trim().split(/\r?\n/).slice(0,9).join(' '),'ideas judge ideas judge rough rough rough compare plan',out);
  assert.match(w.read('.cache/planner.md'),/rough scenes were made[\s\S]*holds the winner \(idea/);
  assert.match(w.read('plans/qwen/loop/a.md'),/3 of 4 ideas say the word; staging ideas 3, 2, 4/);
  assert.match(w.read('plans/qwen/loop/a.md'),/Rough scenes: number 3 wins/);
});
test('ideas given in the task are staged as they are, with no idea round',t=>{
  const w=worker(t,'given'), r=w.run(), out=r.stdout+r.stderr;
  assert.equal(w.read('.cache/calls').trim().split(/\r?\n/).slice(0,4).join(' '),'rough rough rough plan',out);
  assert.match(w.read('plans/qwen/loop/a.md'),/Ideas from the task: staging 3[\s\S]*Rough scenes: number 1 wins/);
});
test('one good guess is not enough: the second fresh model must say the word too',t=>{
  const w=worker(t,'lucky'), r=w.run(), out=r.stdout+r.stderr;
  assert.match(w.read('plans/qwen/loop/b.md'),/\(2 of 2\): PICKED[\s\S]*## Outcome: NEEDS A LOOK/,out);
});
test('no staged idea says the word: one repair of the best; read then, it is planned; still lost, it is held at once',t=>{
  const w=worker(t,'repair'); w.run();
  assert.equal(w.read('.cache/calls').trim().split(/\r?\n/).filter(x=>x==='rough').length,4);
  assert.match(w.read('plans/qwen/loop/a.md'),/Rough scenes: number 4 wins/);
  const h=worker(t,'hopeless'); h.run();
  assert.match(h.read('plans/qwen/loop/a.md'),/## Outcome: NEEDS OPUS: no staged idea says the word/);
  assert.ok(!h.read('.cache/calls').includes('plan')); assert.ok(!h.has('plans/qwen/queue/b.md'));
});
test('a finished scene that reads as another word goes back once, then waits for a person; it is never approved',t=>{
  const w=worker(t,'reads'), r=w.run(), out=r.stdout+r.stderr;
  assert.equal(w.read('.cache/calls').trim().split(/\r?\n/).join(' '),'plan object replay build build',out);
  assert.match(w.read('plans/qwen/loop/b.md'),/## Outcome: NEEDS A LOOK: .*reads as "a bus"/);
});
test('a plan whose rough scene still reads as another word is held, not built',t=>{
  const w=worker(t,'roughlost'); w.run();
  assert.match(w.read('plans/qwen/loop/a.md'),/## Outcome: NEEDS OPUS: the plan passes its numbers but teaches another word/);
  assert.ok(!w.has('plans/qwen/queue/b.md'));
});
test('three agents at once: every task is done in its own copy and merged back, a clash is kept aside',t=>{
  const w=worker(t,'ok');
  w.write('src/effects/vcat-qw.js',"export const QW = {\n  'q-old': 1,\n};\n"); w.write('src/same.js','export const a = 0;\n');
  w.write('.gitattributes',readFileSync('.gitattributes','utf8')); w.write('plans/qwen/results.md','# results\n');
  const pi=w.read('fixture.mjs').replace("else {log('build');}",`else {log('build'); const n=p.match(/([xy][12])\\.md/)?.[1]; if(n){
    fs.writeFileSync('src/effects/vcat-qw.js',fs.readFileSync('src/effects/vcat-qw.js','utf8').replace('\\n};',"\\n  'q-"+n+"': 2,\\n};")); if(n[0]==='y') fs.writeFileSync('src/same.js','export const a = "'+n+'";\\n'); }}`);
  w.write('fixture.mjs',pi);
  for(const n of ['x1','x2','y1','y2']) w.write('plans/qwen/queue/'+n+'.md','Task: build\nModel: basalt\n# '+n+'\n');
  w.git('add','.');w.git('commit','-qm','four builds');w.git('push','-q','origin','worker');
  const r=w.run('--agents','3'), out=r.stdout+r.stderr;
  assert.equal(r.status,0,out); assert.match(out,/3 of 3 agents working/);
  for(const n of ['x1','x2','y1','y2','a','b','b-obj-crate']) assert.ok(w.has('plans/qwen/done/'+n+'.md'),n+'\n'+out);
  const list=w.read('src/effects/vcat-qw.js'); for(const k of ['q-old','q-x1','q-x2']) assert.ok(list.includes("'"+k+"'"),list);
  const kept=['y1','y2'].filter(n=>/could not be merged/.test(w.read('plans/qwen/loop/'+n+'.md'))); assert.equal(kept.length,1,out);
  assert.ok(w.git('branch','--list','agent-work/*').includes(kept[0]));
  assert.match(w.read('plans/qwen/loop/b.md'),/APPROVED by local/);
  assert.equal(w.git('status','--porcelain'),''); assert.ok(!w.has('.git/qwen-active.json'));
  assert.equal(w.git('rev-parse','HEAD'),w.git('rev-parse','origin/worker'));
});
test('pre-existing untracked changes and interrupted checkout stay untouched',t=>{
  const w=worker(t);
  w.write('notes.txt','keep');assert.match(w.run().stdout,/untracked files \(left alone\): notes\.txt/);
  assert.ok(!/notes\.txt/.test(w.git('ls-files')));
  assert.equal(w.read('notes.txt'),'keep');
  w.write('.git/qwen-active.json','{}');const r=w.run();assert.equal(r.status,1);
  assert.match(r.stdout,/interrupted worker/);
});

test('a marker from a worker that is gone, with nothing uncommitted, is cleared and the task runs again',t=>{
  const w=worker(t);
  w.write('.git/qwen-active.json',JSON.stringify({name:'x.md',pid:2147483000}));
  assert.match(w.run().stdout,/cleared a stale marker: x\.md/);
  assert.ok(!w.has('.git/qwen-active.json'));
});

test('137 can use a temporary kit proxy and 147 must measure its moving monkey',async()=>{
  assert.deepEqual(layoutShapes({things:[{name:'hat',object:'straw-hat',make:'return placeholder',box:[1,1,1]}]}),[]);
  const {lint}=await import('../lib/plan-lint.mjs');
  const layout={loop:8,things:[{model:'monkey',keys:[[0,0,0,0],[4,0,1,0],[8,0,0,0]]},{name:'tree',cyl:[0.1,1]}]};
  const g=[{goal:'climb',moves:'monkey',min:0.25,t:[1,3]},{goal:'tree',big:'tree',min:12}];
  const missed=()=>lint('tree',g,layout).some(x=>x.rule==='actor-shows');
  assert.ok(missed());
  g.push({goal:'animal',big:'monkey',min:8},{goal:'seen',visible:'monkey',min:70});
  assert.ok(!missed());
});

test('final inspection stays on the shipped scene and keeps its scan', async()=>{
  const {inspectArgs} = await import('../lib/queue-policy.mjs');
  assert.deepEqual(inspectArgs('Inspect: --loop 8.4 --times 1,2 --strict\r\nCard: x'),['--loop','8.4','--times','1,2','--strict']);
  assert.deepEqual(inspectArgs('Inspect:\r\nCard: y'),[]);
  for (const arg of ['--scan 0','--scan 2','--loop -1','--recipe layout.json','--out somewhere','--loop 8 --loop 1','--times 1,'])
    assert.throws(()=>inspectArgs('Inspect: '+arg));
});

test('an object that is not recognised is not good enough alone (the scene must say what it is); an unclear part gets one repair round',()=>{
  assert.equal(verdict({},1),'done');
  assert.equal(verdict({soft:['x']},1),'again'); assert.equal(verdict({soft:['x']},2),'accept');
  for(const bad of [{hard:['x']},{measured:['x']}]) assert.equal(verdict({...bad,soft:['x']},3),'again');
  const a={n:1,asked:true,soft:['x']}, b={n:2,asked:true,hard:['x']}, c={n:3,asked:false,measured:['x']};
  assert.equal(best([a,b,c]).n,1); assert.ok(usable(a)); assert.ok(!usable(b)); assert.ok(!usable(c)); assert.ok(passable(b)); assert.ok(!passable(c)); assert.ok(!usable(undefined));
  assert.equal(best([a,{...a,n:2}]).n,2);
  assert.ok(!usable({...a,odd:['looks like a gift box']}));
  assert.deepEqual(viewsNamed('View 5 shows two bands; views 2, 3 and 6 hint at them'),[2,3,5,6]);
  const g=[{goal:'soap big',big:'soap',min:12},{goal:'desk big',big:'desk',min:20},{goal:'ring big',big:'ring',min:3}];
  assert.equal(easeBig(g,['  FAIL soap big (t+1): shows 9%','FAIL ring big: 2%']).length,1); assert.deepEqual(g.map(x=>x.min),[8,20,3]);
  assert.deepEqual(viewsNamed('two bands across the top'),[]);
});
