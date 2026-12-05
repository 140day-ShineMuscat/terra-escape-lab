(() => {
  const canvas=document.getElementById('game'), ctx=canvas.getContext('2d'), hud=document.getElementById('hud'), modal=document.getElementById('modal');
  const W=360,H=640, paddle={x:180,y:560,w:100,h:12}; let balls=[];
  const luca=new Image(); luca.src='assets/luca_paddle.png';
  const background=new Image(); background.src='assets/stage3_back.png';
  let bricks=[], items=[], lives, score, state, last=0, elapsed=0, pointer=null;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function init(){bricks=[];for(let y=0;y<6;y++)for(let x=0;x<7;x++)bricks.push({x:82+x*28,y:150+y*22,w:26,h:20,alive:true,hp:(x===0||x===6)?2:1,maxHp:(x===0||x===6)?2:1});items=[];lives=1;score=0;elapsed=0;state='ready';modal.style.display='none';paddle.x=180;resetBall();}
  function resetBall(){balls=[{x:paddle.x,y:paddle.y-8,vx:145,vy:-250,r:7}];}
  function launch(){if(state==='ready'){state='play';last=performance.now();}}
  function move(e){const rect=canvas.getBoundingClientRect();paddle.x=clamp((e.clientX-rect.left)*W/rect.width,paddle.w/2,W-paddle.w/2);if(state==='ready')balls[0].x=paddle.x;}
  canvas.addEventListener('pointerdown',e=>{e.preventDefault();pointer=e.pointerId;canvas.setPointerCapture(pointer);move(e);launch();});
  canvas.addEventListener('pointermove',e=>{if(e.pointerId===pointer){e.preventDefault();move(e);}});
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{if(e.pointerId===pointer)pointer=null;});
  window.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();paddle.x=clamp(paddle.x+(e.key==='ArrowLeft'?-24:24),paddle.w/2,W-paddle.w/2);if(state==='ready')balls[0].x=paddle.x;}if(e.key===' ')launch();});
  function end(success){state='end';if(success)score+=1500;document.getElementById('title').textContent=success?'MISSION CLEAR':'MISSION FAILED';document.getElementById('stats').textContent=`SCORE ${score} · TIME ${Math.floor(elapsed)}초`;document.getElementById('name').value=window.TELRank?.getLastName()||'';document.getElementById('msg').textContent='';modal.style.display='grid';}
  document.getElementById('save').onclick=()=>{const r=window.TELRank?.save({name:document.getElementById('name').value,stageId:'1-3',score,timeSec:Math.floor(elapsed),success:bricks.every(b=>!b.alive)});document.getElementById('msg').textContent=r?.msg||'rank.js를 확인해 주세요.';};
  document.getElementById('restart').onclick=init;document.getElementById('again').onclick=init;document.getElementById('back').onclick=()=>location.href='stage_select_ch1.html';document.getElementById('select').onclick=()=>location.href='stage_select_ch1.html';
  function update(dt){
    elapsed+=dt;
    for(const ball of balls){
      ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
      if(ball.x<ball.r){ball.x=ball.r;ball.vx=Math.abs(ball.vx);}
      if(ball.x>W-ball.r){ball.x=W-ball.r;ball.vx=-Math.abs(ball.vx);}
      if(ball.y<ball.r){ball.y=ball.r;ball.vy=Math.abs(ball.vy);}
      if(ball.vy>0&&ball.y+ball.r>=paddle.y&&ball.y-ball.r<=paddle.y+paddle.h&&Math.abs(ball.x-paddle.x)<=paddle.w/2+ball.r){ball.y=paddle.y-ball.r;ball.vx=clamp((ball.x-paddle.x)*4,-190,190);ball.vy=-Math.sqrt(290*290-ball.vx*ball.vx);}
      for(const b of bricks){
        if(b.alive&&ball.x+ball.r>b.x&&ball.x-ball.r<b.x+b.w&&ball.y+ball.r>b.y&&ball.y-ball.r<b.y+b.h){
          b.hp--;ball.vy=-ball.vy;
          // Move out of the brick to avoid registering the same contact twice.
          ball.y=ball.vy>0?b.y+b.h+ball.r:b.y-ball.r;
          if(!b.hp){b.alive=false;score+=60;if(Math.random()<0.18)items.push({x:b.x+b.w/2,y:b.y+b.h/2,r:10});}
          break;
        }
      }
    }
    balls=balls.filter(ball=>ball.y-ball.r<=H);
    if(bricks.every(b=>!b.alive)){end(true);return;}
    if(!balls.length){lives=0;end(false);return;}
    for(const item of items){
      item.y+=110*dt;
      if(item.y+item.r>=paddle.y&&item.y-item.r<=paddle.y+paddle.h&&Math.abs(item.x-paddle.x)<=paddle.w/2+item.r){
        const source=balls[0];
        balls.push({x:source.x,y:source.y,vx:source.vx===0?145:-source.vx,vy:source.vy,r:source.r});
        item.caught=true;
      }
    }
    items=items.filter(item=>!item.caught&&item.y-item.r<=H);
  }
  function draw(){ctx.fillStyle='#3c2721';ctx.fillRect(0,0,W,H);if(background.complete&&background.naturalWidth)ctx.drawImage(background,0,0,W,H);else{ctx.fillStyle='#ad8d70';ctx.fillRect(12,30,336,470);ctx.fillStyle='#261a18';ctx.fillRect(24,70,312,350);}for(const b of bricks)if(b.alive){ctx.fillStyle=b.hp===2?'#75362d':'#bb5945';ctx.fillRect(b.x,b.y,b.w,b.h);ctx.strokeStyle='#e7bba1';ctx.strokeRect(b.x,b.y,b.w,b.h);}if(luca.complete&&luca.naturalWidth){ctx.drawImage(luca,175,150,1170,820,paddle.x-paddle.w/2,paddle.y,paddle.w,70);}else{ctx.fillStyle='#c0c4c9';ctx.fillRect(paddle.x-paddle.w/2,paddle.y,paddle.w,paddle.h);}for(const item of items){ctx.fillStyle='#39bbdb';ctx.beginPath();ctx.arc(item.x,item.y,item.r,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText('+1',item.x,item.y+4);}ctx.fillStyle='#fff4a5';for(const ball of balls){ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.fill();}if(state==='ready'){ctx.fillStyle='#fff';ctx.font='16px sans-serif';ctx.textAlign='center';ctx.fillText('터치하여 발사',W/2,480);}hud.textContent=`SCORE ${score} · 공 ${balls.length} · ♥ ${lives}`;}
  function frame(now){const dt=Math.min(.033,(now-last)/1000||0);last=now;if(state==='play')update(dt);draw();requestAnimationFrame(frame);}init();requestAnimationFrame(frame);
})();
