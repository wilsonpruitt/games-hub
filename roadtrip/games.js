"use strict";
/* The seven small games. Uses el(), show(), from index.html. */
const save={get(k,d){try{const v=JSON.parse(localStorage.getItem('roadtrip-'+k));return v??d}catch(e){return d}},
  set(k,v){try{localStorage.setItem('roadtrip-'+k,JSON.stringify(v))}catch(e){}}};
const rand=n=>Math.random()*n|0;
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
/* next card from a deck: nothing repeats until every card has been dealt */
function deal(key,all){
  let left=save.get(key,[]).filter(x=>x<all.length);
  if(!left.length) left=shuffle(all.map((_,i)=>i));
  const i=left.pop();save.set(key,left);return all[i];
}
const btn=(label,onclick,cls)=>el('button',{type:'button',onclick,...(cls?{class:cls}:{})},label);
const heading=title=>[el('a',{href:'#',class:'back'},'← Road Trip'),el('h2',{},title)];
const big=(t,id)=>el('div',{class:'ask',...(id?{id}:{})},t);
const note=t=>el('p',{class:'muted'},t);

const SECRETS=('a banana|a toothbrush|a giraffe|a fire truck|the moon|a pillow|a pancake|a bicycle|a penguin|a sock|a lighthouse|a watermelon|a dentist|a kite|a snowman|a piano|a frog|a spoon|a volcano|a backpack|a tractor|a jellyfish|a birthday cake|a mailbox|an umbrella|a dinosaur|a library|a cactus|a hot air balloon|a pair of glasses|a beehive|a trampoline|a submarine|a pumpkin|a windmill|a flashlight|an octopus|a slide|a crayon|a bathtub|a robot|a turtle|a drum|a ladder|a popsicle|a rainbow|a tent|a key|a camel|a school bus').split('|');
const RATHER=[
['have a pet dragon the size of a cat','a cat the size of a dragon'],['be able to fly, but only as fast as you walk','run as fast as a car, but only backwards'],['have spaghetti for hair','meatballs for toes'],['sneeze confetti','burp bubbles'],['live in a treehouse','live on a houseboat'],['talk to animals','speak every language people speak'],['only be able to whisper','only be able to shout'],['have a nose like an elephant','ears like a rabbit'],['eat pizza for every breakfast','eat pancakes for every supper'],['be invisible for a day','be giant for a day'],['have a slide instead of stairs','a trampoline instead of a bed'],['swim in chocolate pudding','jump into a pile of marshmallows'],['be the funniest person alive','the fastest person alive'],['wear clown shoes everywhere','a cape everywhere'],['have a robot that does your chores','a robot that does your homework'],['visit the bottom of the ocean','visit the moon'],['always have to hop','always have to walk sideways'],['have a tail','have wings that do not work'],['be a wizard who can only do tiny spells','a knight with a very small horse'],['only eat crunchy food','only eat squishy food'],['have a pet penguin','a pet monkey'],['be able to breathe underwater','be able to climb like a spider'],['live where it always snows','where it is always summer'],['hiccup every time you laugh','laugh every time you hiccup'],['have to sing everything you say','dance everywhere you go'],['be a famous chef','a famous explorer'],['find a secret door in your house','find a treasure map in your shoe'],['have a mustache made of bees','a hat made of squirrels'],['ride an ostrich to school','ride a turtle to school'],['be able to stop time','be able to rewind one minute'],['have super strength','super hearing'],['never have to take a bath','never have to go to bed'],['be a dog for a day','be a fish for a day'],['live in a castle with no internet','a tiny house with a water park'],['have fingers made of carrots','teeth made of candy corn'],['meet a friendly dinosaur','a friendly alien'],['eat one very hot pepper','kiss a frog'],['have a room full of puppies','a room full of building blocks'],['be able to shrink to mouse size','grow as tall as a house'],['always smell like pickles','always smell like feet']];
const CATEGORIES=('something in a kitchen|an animal|something you wear|a food you do not like|a place to visit|something round|something in a church|a boy’s name|a girl’s name|something cold|something that makes noise|a job|something in a backpack|a sport or game|something sticky|something at the beach|a fruit or vegetable|something with wheels|something soft|a thing in space|something you find outside|a book or movie character|a drink|something smelly|something in a bathroom|a kind of weather|something that flies|a toy|something in a school|a dessert').split('|');
const OPENINGS=['The night the refrigerator started talking, nobody was ready.','A very small elephant knocked politely on the car window.','Grandma opened her purse, and out climbed a penguin.','The map showed a town called Pickleville that had never been there before.','Every dog in the neighborhood woke up able to drive.','There was one button in the elevator that nobody had ever pushed.','The library book was overdue by three hundred years.','A cloud came down and asked for directions.','The new kid at school was obviously three raccoons in a coat.','At the bottom of the cereal box was a key.','The scarecrow decided he needed a vacation.','On Tuesday, gravity took the day off.'];
const SURPRISES=('pickle|trombone|sneeze|marshmallow|pirate|sock|volcano|spaghetti|octopus|birthday|mud|tractor|whisper|cupcake|dragon|umbrella|cheese|helicopter|mustache|frog|lantern|waffle|cowboy|bubble|banjo').split('|');
const SPOTS=[['🐄','cow'],['🐎','horse'],['🐕','dog'],['🐦','bird'],['🚜','tractor'],['🚚','big truck'],['🚌','bus'],['🚓','police car'],['🚒','fire truck'],['🏍️','motorcycle'],['🚲','bicycle'],['✈️','airplane'],['🚂','train'],['⛵','boat'],['🌉','bridge'],['⛪','church'],['🏫','school'],['⛽','gas station'],['🚦','stoplight'],['🛑','stop sign'],['🚧','orange cone'],['🇺🇸','flag'],['🌵','cactus'],['🌳','big tree'],['🌻','flowers'],['💧','water tower'],['🌬️','windmill'],['🐐','goat'],['🐑','sheep'],['🦅','hawk'],['🚐','camper'],['🏥','hospital'],['🍔','burger sign'],['🏗️','crane'],['🌙','the moon'],['🌊','river or lake'],['🚗','red car'],['🚕','yellow car']];

function twenty(){
  let s=save.get('twenty',null);
  const put=v=>{s=v;save.set('twenty',s);draw()};
  function draw(){
    if(!s) return show(...heading('Twenty Questions'),
      el('p',{},'Ask yes-or-no questions. You have twenty.'),
      el('div',{class:'stack'},
        btn('Give me a secret thing',()=>put({n:0,secret:deal('secrets',SECRETS)}),'go'),
        btn('I’ll think of my own',()=>put({n:0}))));
    let peek;
    show(...heading('Twenty Questions'),
      s.secret?el('div',{},note('Only the person answering should look.'),
        peek=btn('Show my secret',()=>{peek.textContent=peek.textContent==='Show my secret'?s.secret+' (tap to hide)':'Show my secret'})):null,
      big(`${s.n} of 20`,'count'),
      el('p',{class:'hint'},s.done?s.done:s.n>=20?'That’s twenty. One last guess!':s.n===19?'One question left.':''),
      el('div',{class:'stack'},
        btn('+1 question',()=>put({...s,n:Math.min(20,s.n+1),done:''}),'go huge'),
        el('div',{class:'row'},btn('Undo',()=>put({...s,n:Math.max(0,s.n-1),done:''})),
          btn('They got it!',()=>put({...s,done:`Solved in ${s.n} question${s.n===1?'':'s'}${s.secret?': '+s.secret:''}.`}))),
        btn('New round',()=>put(null))));
  }
  draw();
}
function number(){
  let s=save.get('number',null);
  const fresh=()=>({target:1+rand(1000),lo:1,hi:1000,n:0,last:'',won:false});
  if(!s) s=fresh();
  function draw(){
    save.set('number',s);
    const input=el('input',{id:'guess',type:'number',inputmode:'numeric',min:'1',max:'1000','aria-label':'Guess'});
    const go=()=>{const g=Number(input.value);if(!Number.isInteger(g)||g<1||g>1000)return input.focus();
      s.n++;
      if(g===s.target){s.won=true;s.last=`${g} is it! ${s.n} guess${s.n===1?'':'es'}.`}
      else if(g<s.target){s.lo=Math.max(s.lo,g+1);s.last=`Higher than ${g}!`}
      else{s.hi=Math.min(s.hi,g-1);s.last=`Lower than ${g}!`}
      draw()};
    input.onkeydown=e=>{if(e.key==='Enter')go()};
    show(...heading('Guess the Number'),
      el('p',{},'I’m thinking of a number from 1 to 1,000. Shout your guesses.'),
      big(s.last||'First guess?','said'),
      note(`Between ${s.lo} and ${s.hi} · ${s.n} so far`),
      s.won?null:input,
      el('div',{class:'row'},s.won?null:btn('Guess',go,'go'),btn('New number',()=>{s=fresh();draw()})));
    if(!s.won) input.focus();
  }
  draw();
}
function rather(){
  function draw(q){
    show(...heading('Would You Rather'),note('Read it out. Everyone picks, and says why.'),
      big('Would you rather…'),el('p',{class:'story',id:'a'},q[0]),el('p',{class:'hint'},'or'),el('p',{class:'story'},q[1]+'?'),
      btn('Next question',()=>draw(deal('rather',RATHER)),'go'));
  }
  draw(deal('rather',RATHER));
}
function bingo(){
  const card=()=>({spots:shuffle(SPOTS.map((_,i)=>i)).slice(0,16),on:[]});
  let s=save.get('bingo',null)||{who:0,cards:[card(),card()]};
  const LINES=[...[0,1,2,3].flatMap(i=>[[0,1,2,3].map(j=>i*4+j),[0,1,2,3].map(j=>j*4+i)]),[0,5,10,15],[3,6,9,12]];
  function draw(){
    save.set('bingo',s);
    const c=s.cards[s.who], won=LINES.some(l=>l.every(i=>c.on.includes(i)));
    show(...heading('Car Bingo'),
      el('div',{class:'row'},...[0,1].map(p=>el('button',{type:'button',class:p===s.who?'go':'','aria-pressed':String(p===s.who),onclick:()=>{s.who=p;draw()}},`Card ${p+1}`))),
      el('p',{class:'hint',id:'bingo'},won?'BINGO! 🎉':'Four in a row wins.'),
      el('div',{class:'grid'},...c.spots.map((n,i)=>el('button',{type:'button',class:c.on.includes(i)?'cell on':'cell','aria-pressed':String(c.on.includes(i)),
        onclick:()=>{c.on=c.on.includes(i)?c.on.filter(x=>x!==i):[...c.on,i];draw()}},el('b',{},SPOTS[n][0]),SPOTS[n][1]))),
      btn('New card',()=>{s.cards[s.who]=card();draw()}));
  }
  draw();
}
function alphabet(){
  let s=save.get('alphabet',null)||[0,0];
  const ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function draw(){
    save.set('alphabet',s);
    show(...heading('Alphabet Hunt'),note('Find each letter in order on signs and license plates.'),
      ...[0,1].map(p=>el('section',{class:'team'},
        el('div',{class:'muted'},`Team ${p+1} · ${s[p]} of 26`),
        big(s[p]<26?ABC[s[p]]:'Done! 🏁'),
        el('div',{class:'row'},s[p]<26?btn('Found it',()=>{s[p]++;draw()},'go'):null,
          s[p]?btn('Undo',()=>{s[p]--;draw()}):null))),
      btn('Start over',()=>{s=[0,0];draw()}));
  }
  draw();
}
function blitz(){
  function draw(){
    const letter='ABCDEFGHIJKLMNOPRSTW'[rand(20)];
    show(...heading('Category Blitz'),note('Take turns. No repeats. Stuck? You’re out until the next card.'),
      big(letter,'letter'),el('p',{class:'story'},deal('blitz',CATEGORIES)),
      btn('Next card',draw,'go'));
  }
  draw();
}
function chain(){
  let turn=0, opening=deal('chain',OPENINGS);
  function draw(){
    const surprise=turn>0&&turn%3===0;
    show(...heading('Story Chain'),
      el('p',{class:'story'},opening),
      big(turn===0?'First person: what happens next?':surprise?'Use this word:':'Next person, add a sentence.'),
      el('p',{class:'hint',id:'surprise'},surprise?deal('surprises',SURPRISES):''),
      el('div',{class:'row'},btn('Next turn',()=>{turn++;draw()},'go'),btn('New story',chain)));
  }
  draw();
}
