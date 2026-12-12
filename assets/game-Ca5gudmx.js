(function(){var e=document.querySelector(`header`),t=scrollY,n=0;function r(){n=0;var r=scrollY,i=r-t;r<80||i<-6?e.classList.remove(`hide`):i>6&&!e.contains(document.activeElement)&&e.classList.add(`hide`),Math.abs(i)>6&&(t=r)}addEventListener(`scroll`,function(){n||(n=1,requestAnimationFrame(r))},{passive:!0}),e.addEventListener(`focusin`,function(){e.classList.remove(`hide`)})})(),(function(){let e={cob:`*> Language : COBOL (GnuCOBOL, free format)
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
DSPTEXT ERASE                   # display text register`},t=e=>document.getElementById(e),n=t(`g-cv`),r=n.getContext(`2d`),i={easy:{g:28,burn:13,rocks:0,wind:0},normal:{g:34,burn:16,rocks:1,wind:1},hard:{g:42,burn:19,rocks:2,wind:2}},a={lv:1,score:0,best:0,diff:`normal`,lang:`cob`,snd:!0};try{a.best=+localStorage.getItem(`gp-lander-best`)||0}catch{}let o=800,s=440,c=null,l=[],u=0,d=0,f=`idle`,p={l:0,r:0,t:0},m=null,h=null;function g(){if(!a.snd)return null;try{return m||=new(window.AudioContext||window.webkitAudioContext),m.state===`suspended`&&m.resume(),m}catch{return null}}function _(e,t,n,r){let i=g();if(i)try{let a=i.createOscillator(),o=i.createGain();a.type=n||`square`,a.frequency.value=e,o.gain.value=r||.05,a.connect(o),o.connect(i.destination),a.start(),o.gain.exponentialRampToValueAtTime(1e-4,i.currentTime+t),a.stop(i.currentTime+t)}catch{}}function v(e){try{if(!h){if(!e)return;let t=g();if(!t)return;let n=t.createOscillator();h=t.createGain(),n.type=`sawtooth`,n.frequency.value=55,h.gain.value=0,n.connect(h),h.connect(t.destination),n.start()}h.gain.value=e&&a.snd?.03:0}catch{}}function y(e){let n=t(`g-log`),r=document.createElement(`li`);for(r.textContent=e,n.insertBefore(r,n.firstChild);n.children.length>5;)n.removeChild(n.lastChild)}function b(e){let t=Math.round(o/20),n=o/t,r=2+Math.floor(Math.random()*(t-e-4)),i=s-110,a=0,c=[];for(let n=0;n<=t;n++)n>=r&&n<=r+e?(n===r&&(a=i),i=a):i=Math.max(s-210,Math.min(s-50,i+(Math.random()-.5)*64)),c.push(i);return{pts:c,st:n,x0:r*n,x1:(r+e)*n,py:a}}function x(e,t){t=Math.max(0,Math.min(o-.01,t));let n=Math.floor(t/e.st),r=t/e.st-n;return e.pts[n]*(1-r)+e.pts[n+1]*r}function S(){let e=innerWidth<700;o=e?480:800,s=e?560:440,n.width=o,n.height=s;let t=i[a.diff],r=a.lv;l=Array.from({length:70},()=>[Math.random()*o,Math.random()*s*.75,Math.random()*1.5+.4]),c={T:b(Math.max(2,4-Math.floor((r-1)/2))),x:o/2+(Math.random()-.5)*200,y:50,vx:(Math.random()-.5)*40,vy:0,a:0,fuel:100,t:0,al:0,alOn:!1,thr:!1,wmax:t.wind*(r-1+ +(t.wind===2))*5,wph:Math.random()*6.28,w:0,rocks:Array.from({length:t.rocks+Math.min(4,r-1)},(e,t)=>({x:Math.random()*o,y:90+t%4*38,vx:(Math.random()<.5?-1:1)*(25+Math.random()*25),r:11})),pods:[0,1].map(()=>({x:60+Math.random()*(o-120),y:90+Math.random()*110,got:0})),end:``}}function C(e){let t=Math.cos(e.a),n=Math.sin(e.a);return[[-11,13],[11,13],[0,-14],[-9,-4],[9,-4]].map(([r,i])=>[e.x+r*t-i*n,e.y+r*n+i*t])}let w={cob:/\b(IDENTIFICATION|DIVISION|PROGRAM-ID|DATA|WORKING-STORAGE|SECTION|PROCEDURE|PERFORM|UNTIL|ADD|SUBTRACT|FROM|TO|IF|ELSE|END-IF|MOVE|COMPUTE|DISPLAY|ACCEPT|STOP|RUN|PIC|VALUE|AND|OR|WITH|NO|ADVANCING)\b/g,agc:/\b(CA|CS|AD|SU|TS|TC|TCF|EXTEND|BZF|BZMF|SETLOC|DEC|OCT|ERASE)\b/g},T={cob:`*>`,agc:`#`},E={cob:`LANDER.COB`,agc:`LANDER.AGC`},D=e=>e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`);function O(e,t){let n=e.indexOf(T[t]),r=n<0?e:e.slice(0,n),i=n<0?``:e.slice(n),a=(i.match(/@[A-Z]+/g)||[]).map(e=>e.slice(1));return n>=0&&(i=i.replace(/@[A-Z]+ ?/g,``).trimEnd(),i===T[t]&&(i=``,r=r.trimEnd())),{a:r,cm:i,tags:a}}function k(t){return e[t].split(`
`).map(e=>{let n=O(e,t);return(n.a+n.cm).trimEnd()}).join(`
`)}let A={},j={};function M(){let n=a.lang;A={},j={};let r=t(`g-code`);r.innerHTML=e[n].split(`
`).map((e,t)=>{let r=O(e,n),i=D(r.a).replace(w[n],`<span class="k">$1</span>`)+(r.cm?`<span class="c">`+D(r.cm)+`</span>`:``);return`<span class="ln" data-i="`+t+`" data-t="`+r.tags.join(` `)+`">`+(i||` `)+`</span>`}).join(``),r.querySelectorAll(`.ln`).forEach(e=>{(e.dataset.t?e.dataset.t.split(` `):[]).forEach(t=>{(A[t]=A[t]||[]).push(e)})}),t(`g-fn`).textContent=E[n],t(`g-tab-cob`).setAttribute(`aria-pressed`,n===`cob`),t(`g-tab-agc`).setAttribute(`aria-pressed`,n===`agc`),document.querySelectorAll(`#g-lang button`).forEach(e=>e.setAttribute(`aria-pressed`,e.dataset.v===n)),t(`g-wt`).textContent=n===`cob`?`· WORKING-STORAGE (decimal fields)`:`· erasable memory (15-bit words)`,t(`g-c1`).textContent=n===`cob`?`COBOL reads almost like English: ADD BURN TO VVEL is one statement. The same job in AGC Assembly takes three instructions (CA, AD, TS). Switch the language to compare.`:`AGC Assembly works one tiny step at a time: CA loads a value, AD adds to it, TS stores it back. The COBOL version of the same job is the single statement ADD BURN TO VVEL. Switch the language to compare.`,t(`g-c2`).textContent=n===`cob`?`Each COBOL variable is declared with a PIC clause (for example PIC S9(4): a signed number of four decimal digits). The memory watch shows them like that.`:`The AGC stores numbers as 15-bit words, with negative numbers in ones' complement. The memory watch shows each value in decimal (DEC) and in octal (OCT), as the real listings do.`,N(new Set(c&&c.end?c.end.split(` `):[])),z(!0)}function N(e){for(let t in A){let n=e.has(t);j[t]!==n&&(j[t]=n,A[t].forEach(e=>e.classList.toggle(`hot`,n)))}}let P=(e,t)=>String(Math.abs(e)).padStart(t,`0`),F=e=>e<0?`-`:`+`,I=e=>((e>=0?e:~-e)&32767).toString(8).padStart(5,`0`),L=``;function R(){let e=c;return{ALT:Math.max(0,Math.round((x(e.T,e.x)-e.y-13)/3))*10,VVEL:-Math.round(e.vy),HVEL:Math.round(e.vx),FUEL:Math.round(e.fuel),THRUST:+!!e.thr,CYCLES:Math.floor(e.t),SCORE:Math.min(99999,a.score),DSPTEXT:e.end.indexOf(`WIN`)>=0?`LANDED`:e.end.indexOf(`CRASH`)>=0?`CRASH`:`FLYING`}}function z(e){if(!c)return;let n=R(),r=[];a.lang===`cob`?[[`ALT`,`S9(6)`,F(n.ALT)+P(n.ALT,6)],[`VVEL`,`S9(4)`,F(n.VVEL)+P(n.VVEL,4)],[`HVEL`,`S9(4)`,F(n.HVEL)+P(n.HVEL,4)],[`FUEL`,`9(3)`,P(n.FUEL,3)],[`THRUST`,`9`,String(n.THRUST)],[`CYCLES`,`9(4)`,P(n.CYCLES,4)],[`SCORE`,`9(5)`,P(n.SCORE,5)],[`DSPTEXT`,`X(8)`,n.DSPTEXT]].forEach(e=>r.push(e[0].padEnd(8)+`PIC `+e[1].padEnd(8)+` `+e[2])):([`ALT`,`VVEL`,`HVEL`,`FUEL`,`THRUST`,`CYCLES`,`SCORE`].forEach(e=>r.push(e.padEnd(8)+`DEC `+String(n[e]).padStart(6)+`   OCT `+I(n[e]))),r.push(`DSPTEXT`.padEnd(8)+`DEC `+String(n.DSPTEXT===`LANDED`?1:n.DSPTEXT===`CRASH`?2:0).padStart(6)+`   (1=LANDED 2=CRASH)`));let i=r.join(`
`);(e||i!==L)&&(L=i,t(`g-watch`).textContent=i)}function B(e,n,r,i){if(f=e?`won`:`lost`,cancelAnimationFrame(u),v(!1),c.end=i,t(`g-title`).textContent=n,t(`g-txt`).textContent=r,t(`g-go`).textContent=e?`▶ Next level`:`↻ Play again`,t(`g-msg`).hidden=!1,t(`g-al`).hidden=!0,a.score>a.best){a.best=a.score;try{localStorage.setItem(`gp-lander-best`,String(a.best))}catch{}}N(new Set(i.split(` `))),W(),G(),z(!0),t(`g-pause`).textContent=`⏸ Pause`}function V(){let e=c,t=e.vy/10,n=a.lv,r=100*n,i=Math.round(e.fuel),o=Math.max(0,Math.round((3.5-t)*20)),s=r+i+o;a.score+=s,_(523,.15,`square`,.05),setTimeout(()=>_(659,.15,`square`,.05),150),setTimeout(()=>_(784,.3,`square`,.05),300),y(`Level `+n+` landed: +`+s+` points`),B(1,`The Eagle has landed!`,`Level `+n+` complete.
Landing bonus `+r+` + fuel left `+i+` + soft touch `+o+` = +`+s+` points.`,`LAND WIN`)}function H(e,t){_(120,.5,`sawtooth`,.07),y(`Crash on level `+a.lv+`: `+e.toLowerCase()),B(0,e,t+`
Final score: `+a.score+(a.score>=a.best&&a.score>0?` (new best!)`:``)+`.`,`LAND CRASH`)}function U(e){let n=c,r=i[a.diff];p.l&&(n.a-=2*e),p.r&&(n.a+=2*e),n.a=Math.max(-1.7,Math.min(1.7,n.a)),n.thr=!!p.t&&n.fuel>0,n.thr&&(n.vx+=Math.sin(n.a)*130*e,n.vy-=Math.cos(n.a)*130*e,n.fuel=Math.max(0,n.fuel-r.burn*e)),n.w=n.wmax?n.wmax*Math.sin(n.t*.8+n.wph):0,n.vx+=n.w*e,n.vy+=r.g*e,n.x+=n.vx*e,n.y+=n.vy*e,n.t+=e,n.x<0&&(n.x+=o),n.x>o&&(n.x-=o),n.t>5&&!n.al&&(n.al=n.t+3.5,y(`PROG ALARM 1202 raised`),_(880,.2,`square`,.06),setTimeout(()=>_(880,.2,`square`,.06),260));let s=n.alOn;n.alOn=!!(n.al&&n.t<n.al),s&&!n.alOn&&y(`Alarm cleared, program kept running`),t(`g-al`).hidden=!n.alOn;for(let e of n.pods)!e.got&&Math.hypot(e.x-n.x,e.y-n.y)<22&&(e.got=1,n.fuel=Math.min(100,n.fuel+25),a.score+=10,y(`Fuel pod: +25% fuel, +10 points`),_(1046,.12,`triangle`,.06));for(let t of n.rocks)if(t.x+=t.vx*e,t.x<-20&&(t.x=o+20),t.x>o+20&&(t.x=-20),Math.hypot(t.x-n.x,t.y-n.y)<t.r+13)return H(`Hit by a rock`,`A rock struck the module. Keep away from the drifting rocks and try again.`);if(n.y<-40)return H(`Lost in space`,`You flew off into space. Use short bursts of thrust.`);if(C(n).some(e=>e[1]>=x(n.T,e[0]))){let e=n.x>n.T.x0+8&&n.x<n.T.x1-8,t=n.vy/10,r=Math.abs(n.vx)/10,i=Math.abs(n.a)*57.3;return e&&t<3.5&&r<2&&i<14?V():H(`Crash!`,(e?t>=3.5?`You came down too fast (`+t.toFixed(1)+` m/s).`:r>=2?`Too much sideways speed (`+r.toFixed(1)+` m/s).`:`The module was not upright.`:`You missed the pad.`)+` Try again.`)}let l=new Set([`GRAV`,`MOVE`]);n.thr&&(l.add(`THR`),l.add(`FUEL`)),n.wmax&&Math.abs(n.w)>1&&l.add(`WIND`),n.alOn&&l.add(`ALARM`),N(l),v(n.thr)}function W(){let e=c,n=Math.max(0,Math.round((x(e.T,e.x)-e.y-13)/3)),r=e.vy/10,i=e.vx/10;t(`g-alt`).textContent=n+` m`,t(`g-vy`).textContent=r.toFixed(1),t(`g-vx`).textContent=i.toFixed(1),t(`g-an`).textContent=e.alOn?`--`:Math.round(e.a*57.3)+`°`,t(`g-fu`).textContent=Math.round(e.fuel)+`%`,t(`g-wd`).textContent=e.wmax?(e.w>0?`→ `:`← `)+Math.abs(e.w).toFixed(0):`calm`,t(`g-lv`).textContent=a.lv,t(`g-sc`).textContent=a.score,t(`g-be`).textContent=a.best,t(`g-vy`).className=r>=3.5?`bad`:``,t(`g-vx`).className=Math.abs(i)>=2?`bad`:``,t(`g-an`).className=!e.alOn&&Math.abs(e.a)*57.3>=14?`bad`:``,t(`g-fu`).className=e.fuel<20?`bad`:``}function G(){let e=c,t=e.T;if(r.fillStyle=`#241B3A`,r.fillRect(0,0,o,s),r.fillStyle=`#fff`,l.forEach(e=>{r.globalAlpha=.4+e[2]/3,r.fillRect(e[0],e[1],e[2],e[2])}),r.globalAlpha=1,r.beginPath(),r.moveTo(0,s),t.pts.forEach((e,n)=>r.lineTo(n*t.st,e)),r.lineTo(o,s),r.closePath(),r.fillStyle=`#4A3F68`,r.fill(),r.strokeStyle=`#8C7DB8`,r.lineWidth=2,r.stroke(),r.fillStyle=`#D97BA7`,r.fillRect(t.x0,t.py-3,t.x1-t.x0,6),r.fillStyle=`#fff`,r.font=`700 12px DM Sans,sans-serif`,r.textAlign=`center`,r.fillText(`LANDING PAD`,(t.x0+t.x1)/2,t.py+20),e.pods.forEach(t=>{if(t.got)return;let n=Math.sin(e.t*3+t.x)*3;r.beginPath(),r.arc(t.x,t.y+n,10,0,7),r.fillStyle=`#E8C46A`,r.fill(),r.fillStyle=`#241B3A`,r.font=`700 12px DM Sans,sans-serif`,r.fillText(`F`,t.x,t.y+n+4)}),e.rocks.forEach(e=>{r.beginPath(),r.arc(e.x,e.y,e.r,0,7),r.fillStyle=`#9A93AC`,r.fill(),r.fillStyle=`#6E6788`,r.beginPath(),r.arc(e.x-3,e.y-2,3,0,7),r.fill()}),e.wmax){r.fillStyle=`#CFC6E6`,r.font=`700 12px DM Sans,sans-serif`,r.textAlign=`left`;let t=Math.min(5,Math.max(1,Math.round(Math.abs(e.w)/4)));r.fillText(`WIND `+(e.w>0?`>`.repeat(t):`<`.repeat(t)),10,s-12)}r.save(),r.translate(e.x,e.y),r.rotate(e.a),e.thr&&(r.beginPath(),r.moveTo(-6,10),r.lineTo(0,26+Math.random()*12),r.lineTo(6,10),r.fillStyle=`#F0A8C8`,r.fill()),r.strokeStyle=`#fff`,r.lineWidth=2,r.beginPath(),r.moveTo(-6,8),r.lineTo(-11,13),r.moveTo(6,8),r.lineTo(11,13),r.moveTo(-14,13),r.lineTo(-8,13),r.moveTo(8,13),r.lineTo(14,13),r.stroke(),r.fillStyle=`#E8E2F5`,r.fillRect(-8,-4,16,12),r.fillStyle=`#fff`,r.beginPath(),r.arc(0,-6,8,0,7),r.fill(),r.fillStyle=`#5E3DA6`,r.beginPath(),r.arc(0,-6,3.5,0,7),r.fill(),r.restore()}function K(e){if(f!==`play`)return;let t=Math.min(.05,(e-d)/1e3||0);d=e,U(t),f===`play`&&(W(),G(),z(),u=requestAnimationFrame(K))}function q(){S(),p.l=p.r=p.t=0,f=`play`,t(`g-msg`).hidden=!0,t(`g-al`).hidden=!0,n.focus({preventScroll:!0}),g(),d=performance.now(),y(`Level `+a.lv+` started (`+a.diff+`)`),N(new Set),W(),z(!0),u=requestAnimationFrame(K)}function J(){f===`play`&&(f=`paused`,cancelAnimationFrame(u),v(!1),t(`g-title`).textContent=`Paused`,t(`g-txt`).textContent=`The program is frozen. Read the code and the memory watch, then resume.`,t(`g-go`).textContent=`▶ Resume`,t(`g-msg`).hidden=!1,t(`g-pause`).textContent=`▶ Resume`)}function Y(){f===`paused`&&(f=`play`,t(`g-msg`).hidden=!0,t(`g-pause`).textContent=`⏸ Pause`,n.focus({preventScroll:!0}),d=performance.now(),u=requestAnimationFrame(K))}function X(){cancelAnimationFrame(u),v(!1),f=`idle`,a.lv=1,a.score=0,S(),p.l=p.r=p.t=0,t(`g-title`).textContent=`Moon Lander Lab`,t(`g-txt`).textContent=`Land softly on the pink pad. Collect fuel pods, avoid rocks and watch the wind. Levels get harder: a narrower pad, more rocks, stronger gusts.`,t(`g-go`).textContent=`▶ Start landing`,t(`g-msg`).hidden=!1,t(`g-al`).hidden=!0,t(`g-pause`).textContent=`⏸ Pause`,N(new Set),W(),G(),z(!0)}t(`g-go`).onclick=()=>{if(f===`paused`)return Y();if(f===`won`)return a.lv++,q();f===`lost`&&(a.lv=1,a.score=0),q()},t(`g-pause`).onclick=()=>{f===`play`?J():Y()};function Z(){t(`g-snd`).textContent=a.snd?`🔊 Sound on`:`🔇 Sound off`,t(`g-snd`).setAttribute(`aria-pressed`,a.snd),a.snd||v(!1)}t(`g-snd`).onclick=()=>{a.snd=!a.snd,Z()},document.querySelectorAll(`#g-lang button`).forEach(e=>e.onclick=()=>{a.lang=e.dataset.v,M()}),t(`g-tab-cob`).onclick=()=>{a.lang=`cob`,M()},t(`g-tab-agc`).onclick=()=>{a.lang=`agc`,M()},document.querySelectorAll(`#g-diff button`).forEach(e=>e.onclick=()=>{a.diff=e.dataset.v,document.querySelectorAll(`#g-diff button`).forEach(t=>t.setAttribute(`aria-pressed`,t===e)),X(),y(`Difficulty: `+a.diff)}),t(`g-dl`).onclick=()=>{let e=URL.createObjectURL(new Blob([k(a.lang)+`
`],{type:`text/plain`})),t=document.createElement(`a`);t.href=e,t.download=E[a.lang].toLowerCase().replace(`.agc`,`.agc`).replace(`.cob`,`.cob`),document.body.appendChild(t),t.click(),t.remove(),setTimeout(()=>URL.revokeObjectURL(e),1e3)},t(`g-copy`).onclick=()=>{let e=k(a.lang)+`
`,n=()=>{t(`g-copy`).textContent=`Copied!`,setTimeout(()=>t(`g-copy`).textContent=`Copy`,1200)},r=()=>{let t=document.createElement(`textarea`);t.value=e,document.body.appendChild(t),t.select();try{document.execCommand(`copy`),n()}catch{}t.remove()};try{navigator.clipboard.writeText(e).then(n,r)}catch{r()}};let Q={ArrowLeft:`l`,a:`l`,A:`l`,ArrowRight:`r`,d:`r`,D:`r`,ArrowUp:`t`,w:`t`,W:`t`," ":`t`};addEventListener(`keydown`,e=>{if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if(e.key===`p`||e.key===`P`){(f===`play`||f===`paused`)&&(e.preventDefault(),f===`play`?J():Y());return}if(e.key===`m`||e.key===`M`){a.snd=!a.snd,Z();return}let t=Q[e.key];t&&f===`play`&&(p[t]=1,e.preventDefault())}),addEventListener(`keyup`,e=>{let t=Q[e.key];t&&(p[t]=0)}),addEventListener(`blur`,()=>{p.l=p.r=p.t=0,f===`play`&&J()}),document.querySelectorAll(`.gctl button`).forEach(e=>{let t=e.dataset.k;[`pointerdown`].forEach(n=>e.addEventListener(n,e=>{e.preventDefault(),p[t]=1})),[`pointerup`,`pointerleave`,`pointercancel`].forEach(n=>e.addEventListener(n,()=>p[t]=0))}),M(),X()})();