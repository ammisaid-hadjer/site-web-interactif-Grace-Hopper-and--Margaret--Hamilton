(()=>{(function(){var C=document.querySelector("header"),o=scrollY,h=0;function a(){h=0;var L=scrollY,l=L-o;L<80||l<-6?C.classList.remove("hide"):l>6&&!C.contains(document.activeElement)&&C.classList.add("hide"),Math.abs(l)>6&&(o=L)}addEventListener("scroll",function(){h||(h=1,requestAnimationFrame(a))},{passive:!0}),C.addEventListener("focusin",function(){C.classList.remove("hide")})})();(function(){let C={cob:`*> Language : COBOL (GnuCOBOL, free format)
*> File     : LANDER.cob
*> Goal     : land the module: gravity, engine, fuel, wind gust and alarm 1202
*> Units    : whole numbers. Altitude in tenths of a metre, speeds in tenths
*>            of m/s (negative = falling). One loop pass = 1 second.
*> Run      : cobc -x -free LANDER.cob -o lander   then   ./lander
*> =====================================================================
IDENTIFICATION DIVISION.
PROGRAM-ID. LANDER.

DATA DIVISION.
WORKING-STORAGE SECTION.
*> ---------- Variables (like the erasable memory of the AGC) ----------
01 ALT         PIC S9(6) VALUE 5000.     *> altitude: 500.0 m
01 VVEL        PIC S9(4) VALUE 0.        *> vertical speed
01 HVEL        PIC S9(4) VALUE 0.        *> horizontal speed
01 FUEL        PIC 9(3)  VALUE 100.      *> fuel units
01 THRUST      PIC 9     VALUE 0.        *> 1 = engine on (pilot input)
01 CYCLES      PIC 9(4)  VALUE 0.        *> time-step counter
01 SCORE       PIC 9(5)  VALUE 0.
01 DSPTEXT     PIC X(8)  VALUE "FLYING".
01 SHOW-A      PIC -(6)9.                *> edited fields for DISPLAY
01 SHOW-V      PIC -(4)9.
*> ---------- Constants ----------
01 GRAV        PIC 99    VALUE 16.       *> 1.6 m/s per second
01 BURN        PIC 99    VALUE 40.       *> engine push per second
01 WIND        PIC 9     VALUE 1.        *> gust: +0.1 m/s per second
01 LIMIT-V     PIC 99    VALUE 35.       *> 3.5 m/s
01 LIMIT-H     PIC 99    VALUE 20.       *> 2.0 m/s
01 GUST-END    PIC 99    VALUE 10.       *> the gust lasts 10 cycles
01 ALARM-AT    PIC 99    VALUE 5.        *> alarm 1202 at cycle 5

PROCEDURE DIVISION.
MAIN-PARA.
    PERFORM STEP-PARA UNTIL ALT <= 0
    PERFORM TOUCH-PARA
    DISPLAY "RESULT: " DSPTEXT " SCORE: " SCORE
    STOP RUN.

*> ---------- One time step ----------
STEP-PARA.
    ADD 1 TO CYCLES
    MOVE ALT TO SHOW-A
    MOVE VVEL TO SHOW-V
    DISPLAY "ALT " SHOW-A " VVEL " SHOW-V " FUEL " FUEL
            "  engine on (1) or off (0)? " WITH NO ADVANCING
    ACCEPT THRUST

    SUBTRACT GRAV FROM VVEL                     *> @GRAV gravity pulls down

    IF THRUST = 1 AND FUEL > 0                  *> @THR engine on, fuel left
        ADD BURN TO VVEL                        *> @THR the engine pushes up
        SUBTRACT 1 FROM FUEL                    *> @FUEL one unit burned
    END-IF

    IF CYCLES <= GUST-END                       *> @WIND a gust blows
        ADD WIND TO HVEL                        *> @WIND sideways push
    END-IF

    ADD VVEL TO ALT                             *> @MOVE new altitude

    IF CYCLES = ALARM-AT                        *> @ALARM executive overflow
        DISPLAY "PROG ALARM 1202 - keep landing" *> @ALARM program keeps running
    END-IF.

*> ---------- Touchdown: is the landing safe? ----------
TOUCH-PARA.
    IF VVEL <= 0 - LIMIT-V OR HVEL > LIMIT-H    *> @LAND too fast or too sideways
        MOVE "CRASH" TO DSPTEXT                 *> @CRASH
    ELSE
        MOVE "LANDED" TO DSPTEXT                *> @WIN
        COMPUTE SCORE = 100 + FUEL              *> @WIN bonus for saved fuel
    END-IF.`,agc:`# Language : AGC Assembly (Apollo Guidance Computer, simplified)
# File     : LANDER.agc
# Goal     : land the module: gravity, engine, fuel, wind gust and alarm 1202
# Units    : whole numbers. Altitude in tenths of a metre, speeds in tenths
#            of m/s (negative = falling). One loop pass = 1 second.
# Note     : negative numbers are stored in ones' complement (15 bits).
# ====================================================================

        SETLOC  4000

# ---------- Start: set the initial values ----------
START   CA      ALT0
        TS      ALT             # altitude = 500.0 m
        CA      ZERO
        TS      VVEL            # vertical speed = 0
        TS      HVEL            # horizontal speed = 0
        TS      CYCLES          # cycle counter = 0
        CA      FUEL0
        TS      FUEL            # full tank

# ---------- Main loop: one pass = one second ----------
LOOP    CA      CYCLES
        AD      ONE
        TS      CYCLES          # count the cycle

        CA      VVEL            # @GRAV
        AD      GRAV            # @GRAV GRAV is negative: gravity pulls down
        TS      VVEL            # @GRAV

        CA      THRUST          # @THR is the engine on? (set by the pilot)
        EXTEND                  # @THR
        BZF     NOBURN          # @THR no: skip the burn
        CA      FUEL            # @THR
        EXTEND                  # @THR
        BZMF    NOBURN          # @THR no fuel left: skip the burn
        CA      VVEL            # @THR
        AD      BURN            # @THR the engine pushes the module up
        TS      VVEL            # @THR
        CS      ONE             # @FUEL
        AD      FUEL            # @FUEL
        TS      FUEL            # @FUEL fuel = fuel - 1

NOBURN  CA      CYCLES          # @WIND
        AD      NEG10           # @WIND
        EXTEND                  # @WIND
        BZMF    GUST            # @WIND cycle <= 10: the gust blows
AFTER   CA      ALT             # @MOVE
        AD      VVEL            # @MOVE
        TS      ALT             # @MOVE new altitude = altitude + speed

        CA      CYCLES          # @ALARM
        AD      NEG5            # @ALARM
        EXTEND                  # @ALARM
        BZF     RAISE           # @ALARM cycle 5: executive overflow!
BACK    CA      ALT             # touched the ground?
        EXTEND
        BZMF    TOUCH           # altitude <= 0
        TCF     LOOP            # no: next second

GUST    CA      HVEL            # @WIND
        AD      WIND            # @WIND
        TS      HVEL            # @WIND sideways push
        TCF     AFTER

RAISE   TC      ALARM           # @ALARM flash the PROG light
        OCT     01202           # @ALARM 1202 = executive overflow
        TCF     BACK            # @ALARM the program keeps running

# ---------- Touchdown: is the landing safe? ----------
TOUCH   CA      VVEL            # @LAND VVEL is negative when falling
        AD      LIMITV          # @LAND LIMITV = 35
        EXTEND                  # @LAND
        BZMF    CRASH           # @LAND VVEL + 35 <= 0: too fast
        CA      HVEL            # @LAND
        AD      NEGLIMH         # @LAND NEGLIMH = -20
        EXTEND                  # @LAND
        BZMF    SAFE            # @LAND HVEL <= 20: not too sideways
CRASH   CA      MSGBAD          # @CRASH
        TS      DSPTEXT         # @CRASH show "CRASH"
        TCF     END
SAFE    CA      MSGOK           # @WIN
        TS      DSPTEXT         # @WIN show "LANDED"
        CA      FUEL            # @WIN
        AD      HUNDRED         # @WIN
        TS      SCORE           # @WIN score = 100 + fuel left
END     TCF     END             # stop here

# ---------- Constants ----------
ALT0    DEC     5000            # start altitude (500.0 m)
FUEL0   DEC     100             # fuel units
GRAV    DEC     -16             # -1.6 m/s per second
BURN    DEC     40              # engine push per second
WIND    DEC     1               # gust: +0.1 m/s per second
LIMITV  DEC     35              # 3.5 m/s
NEGLIMH DEC     -20             # -2.0 m/s
NEG10   DEC     -10
NEG5    DEC     -5
HUNDRED DEC     100
ZERO    DEC     0
ONE     DEC     1
MSGOK   DEC     1
MSGBAD  DEC     2

# ---------- Erasable memory ----------
ALT     ERASE                   # altitude
VVEL    ERASE                   # vertical speed
HVEL    ERASE                   # horizontal speed
FUEL    ERASE                   # fuel left
THRUST  ERASE                   # 1 = engine on (pilot input)
CYCLES  ERASE                   # time-step counter
SCORE   ERASE                   # score
DSPTEXT ERASE                   # display text register`},o=t=>document.getElementById(t),h=o("g-cv"),a=h.getContext("2d"),L={easy:{g:28,burn:13,rocks:0,wind:0},normal:{g:34,burn:16,rocks:1,wind:1},hard:{g:42,burn:19,rocks:2,wind:2}},l={lv:1,score:0,best:0,diff:"normal",lang:"cob",snd:!0};try{l.best=+localStorage.getItem("gp-lander-best")||0}catch{}let u=800,A=440,f=null,W=[],p=0,O=0,c="idle",E={l:0,r:0,t:0},R=null,S=null;function v(){if(!l.snd)return null;try{return R=R||new(window.AudioContext||window.webkitAudioContext),R.state==="suspended"&&R.resume(),R}catch{return null}}function g(t,e,n,s){let i=v();if(i)try{let r=i.createOscillator(),d=i.createGain();r.type=n||"square",r.frequency.value=t,d.gain.value=s||.05,r.connect(d),d.connect(i.destination),r.start(),d.gain.exponentialRampToValueAtTime(1e-4,i.currentTime+e),r.stop(i.currentTime+e)}catch{}}function y(t){try{if(!S){if(!t)return;let e=v();if(!e)return;let n=e.createOscillator();S=e.createGain(),n.type="sawtooth",n.frequency.value=55,S.gain.value=0,n.connect(S),S.connect(e.destination),n.start()}S.gain.value=t&&l.snd?.03:0}catch{}}function m(t){let e=o("g-log"),n=document.createElement("li");for(n.textContent=t,e.insertBefore(n,e.firstChild);e.children.length>5;)e.removeChild(e.lastChild)}function ee(t){let e=Math.round(u/20),n=u/e,s=2+Math.floor(Math.random()*(e-t-4)),i=A-110,r=0,d=[];for(let T=0;T<=e;T++)T>=s&&T<=s+t?(T===s&&(r=i),i=r):i=Math.max(A-210,Math.min(A-50,i+(Math.random()-.5)*64)),d.push(i);return{pts:d,st:n,x0:s*n,x1:(s+t)*n,py:r}}function V(t,e){e=Math.max(0,Math.min(u-.01,e));let n=Math.floor(e/t.st),s=e/t.st-n;return t.pts[n]*(1-s)+t.pts[n+1]*s}function B(){let t=innerWidth<700;u=t?480:800,A=t?560:440,h.width=u,h.height=A;let e=L[l.diff],n=l.lv;W=Array.from({length:70},()=>[Math.random()*u,Math.random()*A*.75,Math.random()*1.5+.4]),f={T:ee(Math.max(2,4-Math.floor((n-1)/2))),x:u/2+(Math.random()-.5)*200,y:50,vx:(Math.random()-.5)*40,vy:0,a:0,fuel:100,t:0,al:0,alOn:!1,thr:!1,wmax:e.wind*(n-1+(e.wind===2?1:0))*5,wph:Math.random()*6.28,w:0,rocks:Array.from({length:e.rocks+Math.min(4,n-1)},(i,r)=>({x:Math.random()*u,y:90+r%4*38,vx:(Math.random()<.5?-1:1)*(25+Math.random()*25),r:11})),pods:[0,1].map(()=>({x:60+Math.random()*(u-120),y:90+Math.random()*110,got:0})),end:""}}function te(t){let e=Math.cos(t.a),n=Math.sin(t.a);return[[-11,13],[11,13],[0,-14],[-9,-4],[9,-4]].map(([s,i])=>[t.x+s*e-i*n,t.y+s*n+i*e])}let ne={cob:/\b(IDENTIFICATION|DIVISION|PROGRAM-ID|DATA|WORKING-STORAGE|SECTION|PROCEDURE|PERFORM|UNTIL|ADD|SUBTRACT|FROM|TO|IF|ELSE|END-IF|MOVE|COMPUTE|DISPLAY|ACCEPT|STOP|RUN|PIC|VALUE|AND|OR|WITH|NO|ADVANCING)\b/g,agc:/\b(CA|CS|AD|SU|TS|TC|TCF|EXTEND|BZF|BZMF|SETLOC|DEC|OCT|ERASE)\b/g},Y={cob:"*>",agc:"#"},X={cob:"LANDER.COB",agc:"LANDER.AGC"},q=t=>t.replace(/&/g,"&amp;").replace(/</g,"&lt;");function Z(t,e){let n=t.indexOf(Y[e]),s=n<0?t:t.slice(0,n),i=n<0?"":t.slice(n),r=(i.match(/@[A-Z]+/g)||[]).map(d=>d.slice(1));return n>=0&&(i=i.replace(/@[A-Z]+ ?/g,"").trimEnd(),i===Y[e]&&(i="",s=s.trimEnd())),{a:s,cm:i,tags:r}}function K(t){return C[t].split(`
`).map(e=>{let n=Z(e,t);return(n.a+n.cm).trimEnd()}).join(`
`)}let x={},w={};function I(){let t=l.lang;x={},w={};let e=o("g-code");e.innerHTML=C[t].split(`
`).map((n,s)=>{let i=Z(n,t),r=q(i.a).replace(ne[t],'<span class="k">$1</span>')+(i.cm?'<span class="c">'+q(i.cm)+"</span>":"");return'<span class="ln" data-i="'+s+'" data-t="'+i.tags.join(" ")+'">'+(r||" ")+"</span>"}).join(""),e.querySelectorAll(".ln").forEach(n=>{(n.dataset.t?n.dataset.t.split(" "):[]).forEach(s=>{(x[s]=x[s]||[]).push(n)})}),o("g-fn").textContent=X[t],o("g-tab-cob").setAttribute("aria-pressed",t==="cob"),o("g-tab-agc").setAttribute("aria-pressed",t==="agc"),document.querySelectorAll("#g-lang button").forEach(n=>n.setAttribute("aria-pressed",n.dataset.v===t)),o("g-wt").textContent=t==="cob"?"\xB7 WORKING-STORAGE (decimal fields)":"\xB7 erasable memory (15-bit words)",o("g-c1").textContent=t==="cob"?"COBOL reads almost like English: ADD BURN TO VVEL is one statement. The same job in AGC Assembly takes three instructions (CA, AD, TS). Switch the language to compare.":"AGC Assembly works one tiny step at a time: CA loads a value, AD adds to it, TS stores it back. The COBOL version of the same job is the single statement ADD BURN TO VVEL. Switch the language to compare.",o("g-c2").textContent=t==="cob"?"Each COBOL variable is declared with a PIC clause (for example PIC S9(4): a signed number of four decimal digits). The memory watch shows them like that.":"The AGC stores numbers as 15-bit words, with negative numbers in ones' complement. The memory watch shows each value in decimal (DEC) and in octal (OCT), as the real listings do.",M(new Set(f&&f.end?f.end.split(" "):[])),N(!0)}function M(t){for(let e in x){let n=t.has(e);w[e]!==n&&(w[e]=n,x[e].forEach(s=>s.classList.toggle("hot",n)))}}let D=(t,e)=>String(Math.abs(t)).padStart(e,"0"),F=t=>t<0?"-":"+",ae=t=>((t>=0?t:~-t)&32767).toString(8).padStart(5,"0"),j="";function oe(){let t=f;return{ALT:Math.max(0,Math.round((V(t.T,t.x)-t.y-13)/3))*10,VVEL:-Math.round(t.vy),HVEL:Math.round(t.vx),FUEL:Math.round(t.fuel),THRUST:t.thr?1:0,CYCLES:Math.floor(t.t),SCORE:Math.min(99999,l.score),DSPTEXT:t.end.indexOf("WIN")>=0?"LANDED":t.end.indexOf("CRASH")>=0?"CRASH":"FLYING"}}function N(t){if(!f)return;let e=oe(),n=[];l.lang==="cob"?[["ALT","S9(6)",F(e.ALT)+D(e.ALT,6)],["VVEL","S9(4)",F(e.VVEL)+D(e.VVEL,4)],["HVEL","S9(4)",F(e.HVEL)+D(e.HVEL,4)],["FUEL","9(3)",D(e.FUEL,3)],["THRUST","9",String(e.THRUST)],["CYCLES","9(4)",D(e.CYCLES,4)],["SCORE","9(5)",D(e.SCORE,5)],["DSPTEXT","X(8)",e.DSPTEXT]].forEach(r=>n.push(r[0].padEnd(8)+"PIC "+r[1].padEnd(8)+" "+r[2])):(["ALT","VVEL","HVEL","FUEL","THRUST","CYCLES","SCORE"].forEach(i=>n.push(i.padEnd(8)+"DEC "+String(e[i]).padStart(6)+"   OCT "+ae(e[i]))),n.push("DSPTEXT".padEnd(8)+"DEC "+String(e.DSPTEXT==="LANDED"?1:e.DSPTEXT==="CRASH"?2:0).padStart(6)+"   (1=LANDED 2=CRASH)"));let s=n.join(`
`);(t||s!==j)&&(j=s,o("g-watch").textContent=s)}function ce(){return f.end}function z(t,e,n,s){if(c=t?"won":"lost",cancelAnimationFrame(p),y(!1),f.end=s,o("g-title").textContent=e,o("g-txt").textContent=n,o("g-go").textContent=t?"\u25B6 Next level":"\u21BB Play again",o("g-msg").hidden=!1,o("g-al").hidden=!0,l.score>l.best){l.best=l.score;try{localStorage.setItem("gp-lander-best",String(l.best))}catch{}}M(new Set(s.split(" "))),b(),P(),N(!0),o("g-pause").textContent="\u23F8 Pause"}function se(){let t=f,e=t.vy/10,n=l.lv,s=100*n,i=Math.round(t.fuel),r=Math.max(0,Math.round((3.5-e)*20)),d=s+i+r;l.score+=d,g(523,.15,"square",.05),setTimeout(()=>g(659,.15,"square",.05),150),setTimeout(()=>g(784,.3,"square",.05),300),m("Level "+n+" landed: +"+d+" points"),z(1,"The Eagle has landed!","Level "+n+` complete.
Landing bonus `+s+" + fuel left "+i+" + soft touch "+r+" = +"+d+" points.","LAND WIN")}function U(t,e){g(120,.5,"sawtooth",.07),m("Crash on level "+l.lv+": "+t.toLowerCase()),z(0,t,e+`
Final score: `+l.score+(l.score>=l.best&&l.score>0?" (new best!)":"")+".","LAND CRASH")}function le(t){let e=f,n=L[l.diff];E.l&&(e.a-=2*t),E.r&&(e.a+=2*t),e.a=Math.max(-1.7,Math.min(1.7,e.a)),e.thr=!!E.t&&e.fuel>0,e.thr&&(e.vx+=Math.sin(e.a)*130*t,e.vy-=Math.cos(e.a)*130*t,e.fuel=Math.max(0,e.fuel-n.burn*t)),e.w=e.wmax?e.wmax*Math.sin(e.t*.8+e.wph):0,e.vx+=e.w*t,e.vy+=n.g*t,e.x+=e.vx*t,e.y+=e.vy*t,e.t+=t,e.x<0&&(e.x+=u),e.x>u&&(e.x-=u),e.t>5&&!e.al&&(e.al=e.t+3.5,m("PROG ALARM 1202 raised"),g(880,.2,"square",.06),setTimeout(()=>g(880,.2,"square",.06),260));let s=e.alOn;e.alOn=!!(e.al&&e.t<e.al),s&&!e.alOn&&m("Alarm cleared, program kept running"),o("g-al").hidden=!e.alOn;for(let r of e.pods)!r.got&&Math.hypot(r.x-e.x,r.y-e.y)<22&&(r.got=1,e.fuel=Math.min(100,e.fuel+25),l.score+=10,m("Fuel pod: +25% fuel, +10 points"),g(1046,.12,"triangle",.06));for(let r of e.rocks)if(r.x+=r.vx*t,r.x<-20&&(r.x=u+20),r.x>u+20&&(r.x=-20),Math.hypot(r.x-e.x,r.y-e.y)<r.r+13)return U("Hit by a rock","A rock struck the module. Keep away from the drifting rocks and try again.");if(e.y<-40)return U("Lost in space","You flew off into space. Use short bursts of thrust.");if(te(e).some(r=>r[1]>=V(e.T,r[0]))){let r=e.x>e.T.x0+8&&e.x<e.T.x1-8,d=e.vy/10,T=Math.abs(e.vx)/10,ie=Math.abs(e.a)*57.3;if(r&&d<3.5&&T<2&&ie<14)return se();let re=r?d>=3.5?"You came down too fast ("+d.toFixed(1)+" m/s).":T>=2?"Too much sideways speed ("+T.toFixed(1)+" m/s).":"The module was not upright.":"You missed the pad.";return U("Crash!",re+" Try again.")}let i=new Set(["GRAV","MOVE"]);e.thr&&(i.add("THR"),i.add("FUEL")),e.wmax&&Math.abs(e.w)>1&&i.add("WIND"),e.alOn&&i.add("ALARM"),M(i),y(e.thr)}function b(){let t=f,e=Math.max(0,Math.round((V(t.T,t.x)-t.y-13)/3)),n=t.vy/10,s=t.vx/10;o("g-alt").textContent=e+" m",o("g-vy").textContent=n.toFixed(1),o("g-vx").textContent=s.toFixed(1),o("g-an").textContent=t.alOn?"--":Math.round(t.a*57.3)+"\xB0",o("g-fu").textContent=Math.round(t.fuel)+"%",o("g-wd").textContent=t.wmax?(t.w>0?"\u2192 ":"\u2190 ")+Math.abs(t.w).toFixed(0):"calm",o("g-lv").textContent=l.lv,o("g-sc").textContent=l.score,o("g-be").textContent=l.best,o("g-vy").className=n>=3.5?"bad":"",o("g-vx").className=Math.abs(s)>=2?"bad":"",o("g-an").className=!t.alOn&&Math.abs(t.a)*57.3>=14?"bad":"",o("g-fu").className=t.fuel<20?"bad":""}function P(){let t=f,e=t.T;if(a.fillStyle="#241B3A",a.fillRect(0,0,u,A),a.fillStyle="#fff",W.forEach(n=>{a.globalAlpha=.4+n[2]/3,a.fillRect(n[0],n[1],n[2],n[2])}),a.globalAlpha=1,a.beginPath(),a.moveTo(0,A),e.pts.forEach((n,s)=>a.lineTo(s*e.st,n)),a.lineTo(u,A),a.closePath(),a.fillStyle="#4A3F68",a.fill(),a.strokeStyle="#8C7DB8",a.lineWidth=2,a.stroke(),a.fillStyle="#D97BA7",a.fillRect(e.x0,e.py-3,e.x1-e.x0,6),a.fillStyle="#fff",a.font="700 12px DM Sans,sans-serif",a.textAlign="center",a.fillText("LANDING PAD",(e.x0+e.x1)/2,e.py+20),t.pods.forEach(n=>{if(n.got)return;let s=Math.sin(t.t*3+n.x)*3;a.beginPath(),a.arc(n.x,n.y+s,10,0,7),a.fillStyle="#E8C46A",a.fill(),a.fillStyle="#241B3A",a.font="700 12px DM Sans,sans-serif",a.fillText("F",n.x,n.y+s+4)}),t.rocks.forEach(n=>{a.beginPath(),a.arc(n.x,n.y,n.r,0,7),a.fillStyle="#9A93AC",a.fill(),a.fillStyle="#6E6788",a.beginPath(),a.arc(n.x-3,n.y-2,3,0,7),a.fill()}),t.wmax){a.fillStyle="#CFC6E6",a.font="700 12px DM Sans,sans-serif",a.textAlign="left";let n=Math.min(5,Math.max(1,Math.round(Math.abs(t.w)/4)));a.fillText("WIND "+(t.w>0?">".repeat(n):"<".repeat(n)),10,A-12)}a.save(),a.translate(t.x,t.y),a.rotate(t.a),t.thr&&(a.beginPath(),a.moveTo(-6,10),a.lineTo(0,26+Math.random()*12),a.lineTo(6,10),a.fillStyle="#F0A8C8",a.fill()),a.strokeStyle="#fff",a.lineWidth=2,a.beginPath(),a.moveTo(-6,8),a.lineTo(-11,13),a.moveTo(6,8),a.lineTo(11,13),a.moveTo(-14,13),a.lineTo(-8,13),a.moveTo(8,13),a.lineTo(14,13),a.stroke(),a.fillStyle="#E8E2F5",a.fillRect(-8,-4,16,12),a.fillStyle="#fff",a.beginPath(),a.arc(0,-6,8,0,7),a.fill(),a.fillStyle="#5E3DA6",a.beginPath(),a.arc(0,-6,3.5,0,7),a.fill(),a.restore()}function H(t){if(c!=="play")return;let e=Math.min(.05,(t-O)/1e3||0);O=t,le(e),c==="play"&&(b(),P(),N(),p=requestAnimationFrame(H))}function $(){B(),E.l=E.r=E.t=0,c="play",o("g-msg").hidden=!0,o("g-al").hidden=!0,h.focus({preventScroll:!0}),v(),O=performance.now(),m("Level "+l.lv+" started ("+l.diff+")"),M(new Set),b(),N(!0),p=requestAnimationFrame(H)}function k(){c==="play"&&(c="paused",cancelAnimationFrame(p),y(!1),o("g-title").textContent="Paused",o("g-txt").textContent="The program is frozen. Read the code and the memory watch, then resume.",o("g-go").textContent="\u25B6 Resume",o("g-msg").hidden=!1,o("g-pause").textContent="\u25B6 Resume")}function G(){c==="paused"&&(c="play",o("g-msg").hidden=!0,o("g-pause").textContent="\u23F8 Pause",h.focus({preventScroll:!0}),O=performance.now(),p=requestAnimationFrame(H))}function _(){cancelAnimationFrame(p),y(!1),c="idle",l.lv=1,l.score=0,B(),E.l=E.r=E.t=0,o("g-title").textContent="Moon Lander Lab",o("g-txt").textContent="Land softly on the pink pad. Collect fuel pods, avoid rocks and watch the wind. Levels get harder: a narrower pad, more rocks, stronger gusts.",o("g-go").textContent="\u25B6 Start landing",o("g-msg").hidden=!1,o("g-al").hidden=!0,o("g-pause").textContent="\u23F8 Pause",M(new Set),b(),P(),N(!0)}o("g-go").onclick=()=>{if(c==="paused")return G();if(c==="won")return l.lv++,$();c==="lost"&&(l.lv=1,l.score=0),$()},o("g-pause").onclick=()=>{c==="play"?k():G()};function J(){o("g-snd").textContent=l.snd?"\u{1F50A} Sound on":"\u{1F507} Sound off",o("g-snd").setAttribute("aria-pressed",l.snd),l.snd||y(!1)}o("g-snd").onclick=()=>{l.snd=!l.snd,J()},document.querySelectorAll("#g-lang button").forEach(t=>t.onclick=()=>{l.lang=t.dataset.v,I()}),o("g-tab-cob").onclick=()=>{l.lang="cob",I()},o("g-tab-agc").onclick=()=>{l.lang="agc",I()},document.querySelectorAll("#g-diff button").forEach(t=>t.onclick=()=>{l.diff=t.dataset.v,document.querySelectorAll("#g-diff button").forEach(e=>e.setAttribute("aria-pressed",e===t)),_(),m("Difficulty: "+l.diff)}),o("g-dl").onclick=()=>{let t=URL.createObjectURL(new Blob([K(l.lang)+`
`],{type:"text/plain"})),e=document.createElement("a");e.href=t,e.download=X[l.lang].toLowerCase().replace(".agc",".agc").replace(".cob",".cob"),document.body.appendChild(e),e.click(),e.remove(),setTimeout(()=>URL.revokeObjectURL(t),1e3)},o("g-copy").onclick=()=>{let t=K(l.lang)+`
`,e=()=>{o("g-copy").textContent="Copied!",setTimeout(()=>o("g-copy").textContent="Copy",1200)},n=()=>{let s=document.createElement("textarea");s.value=t,document.body.appendChild(s),s.select();try{document.execCommand("copy"),e()}catch{}s.remove()};try{navigator.clipboard.writeText(t).then(e,n)}catch{n()}};let Q={ArrowLeft:"l",a:"l",A:"l",ArrowRight:"r",d:"r",D:"r",ArrowUp:"t",w:"t",W:"t"," ":"t"};addEventListener("keydown",t=>{if(t.target&&/INPUT|TEXTAREA|SELECT/.test(t.target.tagName))return;if(t.key==="p"||t.key==="P"){(c==="play"||c==="paused")&&(t.preventDefault(),c==="play"?k():G());return}if(t.key==="m"||t.key==="M"){l.snd=!l.snd,J();return}let e=Q[t.key];e&&c==="play"&&(E[e]=1,t.preventDefault())}),addEventListener("keyup",t=>{let e=Q[t.key];e&&(E[e]=0)}),addEventListener("blur",()=>{E.l=E.r=E.t=0,c==="play"&&k()}),document.querySelectorAll(".gctl button").forEach(t=>{let e=t.dataset.k;["pointerdown"].forEach(n=>t.addEventListener(n,s=>{s.preventDefault(),E[e]=1})),["pointerup","pointerleave","pointercancel"].forEach(n=>t.addEventListener(n,()=>E[e]=0))}),I(),_()})();})();
