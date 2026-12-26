'use strict';
const Seascape=(()=>{
  const TAU=Math.PI*2, PI=Math.PI, {sin,cos,pow,abs,max,min}=Math;
  const clamp=x=>max(0,min(1,x)),blend=(a,b,t)=>a+(b-a)*clamp(t),smooth=t=>(1-cos(PI*clamp(t)))/2;
  const rgb=s=>s.match(/../g).map(c=>parseInt(c,16));
  const color=(a,b,k)=>'rgb('+a.map((v,i)=>Math.round(blend(v,b[i],k))).join(',')+')';
  const pal=['0b1431','22356a','724b83','ed878e','f8b477','233861','121f44','1a2853','313d71','745f85','101934','354c79','fad089','487895'].map(rgb);
  const sun=['203966','756494','e7937e','ffbd79','fff198','bd6c5e','23305c','462d53','9f5764','d5786c','492c4b','e59070','ffda6a','79a8ac'].map(rgb);
  function random(i){let x=sin(i*194.875+3.899)*98231.903;return x-Math.floor(x)}
  const rand=Array.from({length:8000},(_,i)=>random(i));
  function colorKey(i,q){return color(pal[i],sun[i],q)}
  function scene(canvas){
    const c=canvas.getContext('2d',{alpha:false});
    let w=1,h=1,k=1,pixel=1,portrait=false;
    function resize(width,height,dpr=1){
      w=width;h=height;k=min(width/1170,height/710);pixel=dpr;
      portrait=w<=h;
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      c.setTransform(dpr,0,0,dpr,0,0);
    }
    function group(x,y,z,rot,f){
      c.save();c.translate(x,y);c.scale(z,z);c.rotate(rot);f();c.restore();
    }
    function poly(col,...p){
      c.fillStyle=col;c.beginPath();c.moveTo(p[0],p[1]);
      for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
      c.closePath();c.fill()
    }
    function path(col,w,...p){
      c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);
      for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()
    }
    function disc(x,y,r,col){if(r<.02)return;c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()}
    function haze(x,y,r,col){
      let g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,col);g.addColorStop(1,'#ffbf7300');disc(x,y,r,g)
    }
    function ring(x,y,r,col,width=1){
      c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()
    }
    function star(x,y,r,col){
      poly(col,x,y-r,x+.23*r,y-.20*r,x+.86*r,y,x+.23*r,y+.22*r,x,y+r,x-.22*r,y+.22*r,x-.86*r,y,x-.23*r,y-.20*r);
    }
    function sky(t,q,theme,menu){
      const top=h*.72,X=w*(menu?.773:.79),Y=h*(menu?(portrait?.215:.292):.202+.017*sin(q*PI)),R=min(w,h)*(portrait?.136:.104);
      let g=c.createLinearGradient(0,0,0,top);
      for(let i=0;i<5;i++)g.addColorStop([0,.38,.73,.93,1][i],colorKey(i,q));
      c.fillStyle=g;c.fillRect(0,0,w,top+2);
      if(theme==='aurora'){
        const a=c.createLinearGradient(0,0,0,top);
        a.addColorStop(0,'#025f7e30');a.addColorStop(.77,'#2ba78376');a.addColorStop(1,'#80c78c55');c.fillStyle=a;c.fillRect(0,0,w,top);
      }
      haze(X,Y,R*5,menu?'#ffd6ad46':'#ffd6b858');
      for(let i=4;i<565;i+=4){
        let x=rand[i]*w,y=rand[i+1]*h*.63,r=rand[i+2]*max(1,k)*1.42;
        c.globalAlpha=(.64+.28*sin(t*1.25+rand[i+3]*TAU))*(1-q*.7);
        if(i%28)disc(x,y,r,'#ffeccf');else star(x,y,2.3*r+1,'#fff1cd');
      }
      c.globalAlpha=1;
      disc(X,Y,R,'#fff1c7');ring(X,Y,R*1.23,'#ffdb9447');ring(X,Y,R*1.34,'#ffdb9428');
      for(let i=0;i<60;i++){
        const off=(rand[i]*1.8-(t*(.003+.001*(i%4))))%1.8;
        let x=off*w, y=h*(.415+.262*rand[i+72]),l=w*.16*rand[i+13]+w*.047;
        const m=c.createLinearGradient(x-l,y,x+l,y);
        m.addColorStop(0,'#ffca9d00');m.addColorStop(.59,i%5===1?'#ffd4a633':'#ffdec024');m.addColorStop(1,'#ffecd400');
        poly(m,x-l,y,x-l*.32,y-h*.006,x+l*.23,y-h*.007,x+l,y+h*.007)
      }
      return X;
    }
    function mountain(t,layer,q){
      const base=h*.726,col=colorKey(9-layer,q);
      const ridge=[];
      for(let i=-2;i<=215;i++){
        const u=i/210, x=u*w, v=(i+t*(.56+layer*.53))/210;
        const a=.48+.27*cos(v*13+layer*5)+.14*cos(v*31+layer*.92)+.06*cos(v*128)+.035*cos(v*278);
        const y=base-(.204-.048*layer)*a*h;
        ridge.push(x,y);
      }
      poly(col,-20,base,...ridge,w+20,base);
      if(layer===2){
        for(let i=0;i<390;i++){
          const j=Math.floor(i/390*210)*2,x=ridge[j]+3,y=ridge[j+1]+4,z=rand[i]*h*.023+6;
          poly(col,x-z*.21,y,x,y-z,x+z*.24,y);
        }
      }
    }
    function island(t,q,m,menu,drift,delivered){
      // A lighthouse and its slate island enter on the last musical phrase.
      const x=menu?w*.857:blend(w*1.23,w*.77,smooth((t-46)/16));
      if(x>w*1.12)return;
      const y=h*.727,z=min(w/1290,h/900)*(portrait?1.6:1.03);
      group(x,y,z,0,()=>{
        const ink=colorKey(10,q);
        poly(ink,-228,0,-209,-15,-171,-15,-141,-28,-126,-26,-90,-48,-75,-44,-50,-61,-8,-55,34,-59,71,-42,95,-47,122,-31,140,-29,164,-15,193,-4,202,4);
        for(let j=0;j<14;j++){
          let px=(j%2?1:-1)*(58+rand[j+160]*84),py=-46+abs(px)*.24,ht=44+rand[j]*53;
          poly(ink,px-15,py,px,py-ht,px+15,py)
        }
        poly('#ffddac',-26,-54,-16,-187,13,-187,24,-54);
        poly('#cb6e57',-21,-100,-19,-132,18,-132,20,-100);
        poly('#30244c82',0,-55,-3,-187,13,-187,24,-55);
        poly(ink,-27,-182,23,-182,22,-172,-25,-172);
        path(ink,3,-17,-181,-17,-208,14,-208,14,-181);
        poly(ink,-27,-209,0,-228,24,-209);
        path(ink,3,0,-224,0,-239);
        poly(ink,-11,-54,-11,-83,3,-83,3,-54);
        const tilt=.145*sin(m*.84)+.04;
        group(0,-195,1,tilt,()=>{
          let g=c.createLinearGradient(-560,0,0,0);g.addColorStop(0,'#ffdb8c00');g.addColorStop(1,'#ffe9a9ab');
          poly(g,0,-9,0,8,-580,43,-580,-51);
        });
        haze(-1,-195,89,'#ffbf74cb');disc(-1,-195,10,'#ffffd7');
        if(drift>.8)haze(-1,-195,166,'#ffe98a8a');
        if(!menu&&delivered&&t>64.19){
          const burst=clamp((t-64.19)*1.5);
          c.globalAlpha=1-burst;
          ring(-1,-195,25+burst*157,'#fff59b',3);
          haze(-1,-195,130+burst*355,'#fff2b2a8');
          for(let i=0;i<18;i++){
            const a=i*TAU/18, radius=burst*(130+rand[i]*130);
            star(-1+radius*cos(a),-195+radius*sin(a),4+rand[i]*12,'#fff7d4');
          }
          c.globalAlpha=1;
        }
      });
    }
    function sea(t,q,X){
      const top=h*.72;
      const g=c.createLinearGradient(0,top,0,h);g.addColorStop(0,colorKey(11,q));g.addColorStop(.24,colorKey(5,q));g.addColorStop(1,colorKey(6,q));
      c.fillStyle=g;c.fillRect(0,top,w,h-top+1);
      for(let i=0;i<1850;i+=4){
        let p=rand[i],x=((rand[i+1]+2-(.003+.016*p)*t)%1)*w;
        const len=(.007+.044*rand[i+2])*(.42+p)*w,y=top+.28*h*p*p,hgt=(p+.1)*max(1,k*1.6);
        c.globalAlpha=.11+.14*rand[i+3];poly(i%3?'#ffd7a0':'#112044',x-len,y,x,y-hgt,x+len*.55,y,x,y+hgt);
      }
      for(let i=2000;i<2600;i+=4){
        const p=rand[i],x=X+(rand[i+1]-.5)*(.07+.18*p)*w+sin(t*1.33+i)*11,y=top+p*h*.243;
        let len=(.006+.026*rand[i+2])*(.49+p)*w;
        c.globalAlpha=(.4+.37*sin(t*2.2+rand[i+3]*TAU))*(1-p*.7);poly('#fff4a8',x-len,y,x,y-1.5,x+len,y,x,y+1.5);
      }
      c.globalAlpha=1;
    }
    function branches(t,q,menu){
      for(let j=0;j<2;j++){
        const ink=j?'#081526':'#142441';
        const center=menu?(j?-.02:.015):1.4-((t*(j?.108:.076)+j*.8)%2);
        group(w*center,h,min(w,h)/750*(j?1.5:1.08),0,()=>{
          poly(ink,-255,14,-210,-44,-102,-84,15,-99,85,-75,156,-50,250,12);
          for(let i=0;i<31;i++){
            let x=(rand[i+61]-.5)*390,y=-84+abs(x)*.28,ht=31+rand[32+i]*85;
            group(x,y,ht/100,0,()=>{
              for(let k=0;k<3;k++)poly(ink,0,-103+k*19,-12-k*6,-56+k*31,11+k*7,-56+k*31);
            });
          }
        });
      }
    }
    function courier(x,y,size,clock,power,bank=0){
      const flap=sin(clock*TAU);
      group(x,y,size,bank,()=>{
        const wing=flap*32-29-power*27;
        poly('#eb9b77',-3,11,-41,wing+4,-22,wing+20,18,1);
        poly('#ffaf78',-68,-2,-29,1,14,7,-31,17);
        poly('#fa825e',-68,-2,-23,17,-39,12);
        poly('#ffe4ad',-40,6,29,-10,13,18);
        poly('#db7155',-30,13,21,5,12,20);
        poly('#fff5d4',-12,4,27,-22,37,-21,48,-13,27,-13,9,15);
        poly('#efa261',37,-21,48,-13,34,-13);
        poly('#eda575',-32,10,-74,wing+10,-24,wing+21,13,2);
        poly('#fff7db',-74,wing+10,-17,wing+16,13,2,-18,6);
        poly('#fdc787',-74,wing+10,-18,6,-32,10);
        poly('#fff5db',-18,6,13,2,-15,16);
        disc(30,-17,1.45,'#352744');
        // The folded red letter travels under the wing.
        c.fillStyle='#f56145';c.fillRect(-14,12,23,15);
        path('#ffe6b7',1.5,-14,12,-3,21,9,12);
      });
    }
    function game(t,m,flight,d,step,menu,motion){
      const x=menu?(portrait?.615:.683)*w:w*(portrait?.30:.305);
      const scale=menu?min(h/385,w/490):min(2.2,max(.52,min(w/947,h/625)));
      const u=w*(portrait?.434:.30),r=max(16,27*scale),ry=h*(portrait?.467:.44);
      const flightY=dt=>ry+min(w*.045,h*.076)*sin((t+dt)*1.03)*motion+sin((t+dt)*.5)*h*.036*motion;
      const y=menu?(portrait?.32:.481)*h+8*sin(m*1.7):flightY(0);
      const beat=pow(1-(max(t,0)*2%1),3);
      const glow=flight?clamp(1-(t-flight.last)/.31):0;
      const headX=x-r-46*scale,headY=y+12*scale-glow*9*motion;
      const good=flight?flight.counts[0]+flight.counts[1]:0;
      const delivered=flight&&good*2>=flight.notes.length;
      const end=smooth((t-62.12)/2.48);
      if(!menu){
        c.save();
        c.globalAlpha=1-end;
        c.beginPath();
        for(let i=-1;i<99;i++){let dt=i/99*(w-x+5)/u;c.lineTo(x+dt*u,flightY(dt))}
        c.strokeStyle='#2a204338';c.lineWidth=3;c.stroke();c.strokeStyle='#ffedc5bc';c.lineWidth=1.6;c.setLineDash([4,7]);c.stroke();
        c.restore();
        for(let n of flight.notes){
          let dt=n.time-t;
          if(n.tier!==null||dt>(w-x)/u+.04)continue;
          const nx=x+u*dt,ny=flightY(dt),z=max(9,scale*16);
          haze(nx,ny,2.5*z,'#ffbf556c');star(nx,ny,z*1.33,'#65405dcc');star(nx,ny,z,n.beat%4===0?'#ffd345':'#fff5c8');disc(nx,ny,z*.3,'#fffde8');
        }
        c.globalAlpha=1-end;
        haze(x,y,r*2,'#ffcf7460');ring(x,y,r,'#512e5b8a',5);ring(x,y,r,'#fff4cb',2.8);
        ring(x,y,r*(1.17+beat*.23),'#ffdf9484',1.1);
        c.globalAlpha=1;
        for(const fx of step){
          const dt=t-fx.t;if(dt<0||dt>.72)continue;
          const ok=fx.tier<2;
          c.globalAlpha=1-dt/.72;
          if(ok){
            ring(x,y,r*(1+dt*3),'#ffe9a8',1.8);
            for(let i=0;i<12;i++){
              const a=TAU*i/12-.75,len=(r*.63+dt*152)*motion;
              star(x+len*cos(a)-dt*19,y+len*sin(a)+84*dt*dt,max(1,5*scale*(1-dt)),i%3===0?'#ff9e68':'#fff7a9');
            }
          }
          if(fx===step[step.length-1]){
            c.textAlign='center';c.fillStyle=ok?'#fff4b7':'#ffd0cb';c.font='800 '+max(16,23*scale)+'px Manrope';
            c.shadowBlur=6;c.shadowColor='#0a152e';c.fillText(fx.text,x,y-r-19-dt*57);c.shadowBlur=0
          }
          c.globalAlpha=1;
        }
      }
      const bx=menu?x:blend(headX,w*(delivered?.77:1.18),end),by=menu?y:blend(headY,delivered?h*.727-195*min(w/1290,h/900)*(portrait?1.6:1.03):h*.38,end)-sin(end*PI)*h*.178;
      for(let j=0;j<50;j++){
        const p=j/50,dx=p*(menu?w*.229:x*.73),dy=10*sin(m*4.36-j*.181)+dx*.18;
        c.globalAlpha=.82*(1-p)*(1-end);disc(bx-scale*43-dx,by+dy+scale*8,rand[j]*2+.38,j%3===2?'#ffeecb':'#ffbd7d');
      }
      c.globalAlpha=1;
      if(!menu)for(let i=0;i<min(3,Math.floor(good/19));i++)
        courier(bx-(65+28*i)*scale,by+(i%2?-68:60)*scale+sin(t*4+i)*7,scale*.39*(1-end),m*.81+i*1.36,0,-.06);
      courier(bx,by,scale*(1-end*.93),m*(menu?.64:1),glow,sin(m*1.24)*.069);
    }
    return function render({width,height,dpr=1,t,m,state,events=[],menu=false,theme='amber',reduced=false}){
      if(width!==w||height!==h||dpr!==pixel)resize(width,height,dpr);
      const q=menu?.19:smooth((t-6)/55),travel=menu?m*.12:reduced?3:t;
      const X=sky(travel,q,theme,menu);
      for(let j=0;j<3;j++)mountain(travel,j,q);
      sea(travel,q,X);island(t,q,m,menu,q,state&&(state.counts[0]+state.counts[1])*2>=state.notes.length);branches(travel,q,menu);
      game(t,m,state,q,events,menu,reduced?0:1);
      if(menu){
        let g=portrait?c.createLinearGradient(0,h*.32,0,h*.92):c.createLinearGradient(0,0,w*.67,0);
        g.addColorStop(0,portrait?'#07142d00':'#07142dd9');g.addColorStop(.57,portrait?'#081431b3':'#0e1f4497');g.addColorStop(1,portrait?'#07142dea':'#07142d00');
        c.fillStyle=g;c.fillRect(0,0,w,h);
      }
    }
  }
  return {scene};
})();
