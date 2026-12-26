'use strict';
const Flight=(()=>{
  const phrases=[
    '00001010','10101010','10101010','10101110',
    '10110101','10110101','11101010','10110111',
    '10111101','11011101','10111101','11011011',
    '11101111','10111101','11111111','11111000'
  ];
  const tiers=['Perfect','Bright','Miss'];
  function chart({motif,mode='flight'}={}){
    const chart=phrases.slice();
    if(/^[01]{8}$/.test(motif)&&motif.includes('1')) chart[6]=chart[9]=chart[13]=motif;
    const notes=[];
    chart.forEach((phrase,i)=>{
      for(let j=0;j<8;j++){
        const beat=i*8+j;
        if(beat<4||beat>124)continue;
        if(mode==='drift'?beat%2===0:phrase[j]==='1')notes.push({time:beat*.5+.018,beat,tier:null});
      }
    });
    return notes;
  }
  function run(cfg){
    const notes=chart(cfg),window=cfg.mode==='drift'?.225:.165;
    const state={notes,counts:[0,0,0],current:0,streak:0,longest:0,score:0,offset:[],extras:0,last:-1000};
    function judge(t,n,tier){
      n.tier=tier;state.current++;state.counts[tier]++;
      if(tier===2)state.streak=0;
      else{
        state.offset.push((t-n.time)*1000);
        state.streak++;
        state.score+=tier===0?100:60;
        state.longest=Math.max(state.streak,state.longest);
      }
      return {text:tiers[tier],tier,beat:n.beat,t};
    }
    function advance(t){
      let prev;
      while(notes[state.current]&&notes[state.current].time<t-window)prev=judge(t,notes[state.current],2);
      return prev;
    }
    function hit(t){
      let old=advance(t);
      const n=notes[state.current];
      if(!n||t<state.last+.115)return old;
      state.last=t;
      if(n.time-t>window){
        if(t<1.5)return old;
        state.streak=0;state.extras++;
        state.score=Math.max(0,state.score-20);
        return old||{t,tier:3,text:'Early'};
      }
      return judge(t,n,Math.abs(n.time-t)<=.075?0:1);
    }
    return {state,hit,advance,window};
  }
  return {chart,run,phrases};
})();
if(typeof module!=='undefined')module.exports=Flight;
