(() => {
  const titles = "Red Meets Yellow|Yellow Meets Blue|Red Meets Blue|How Many Oranges Can You Mix?|Where Does Green Come From?|A World of Blue|Brown Comes from Mixing|What Happens When We Add Black?|What Happens When We Add White?|Why Does the Same Red Look Different?|Mix Your Own Colour|Sort Colours from Light to Dark|A White Wall in Sunlight|What Colour Is a Shadow?|The Edges of Shadows|Bright and Muted Colours|Warm and Cool Colours|Why Do Distant Mountains Look Blue?|The Colours of Old Clothes|Spot the Most Vivid Colour|Two Different Greens|Sunlight and Shade|Is This Green Warm or Cool?|Pick a Warm Colour for a Room|Pick a Cool Colour for the Sky|Can Colours Fool Us?|Change the Background, Change the Colour?|Find Three Different Reds|Explore Colours Outdoors|Paint an Apple with Three Colours|Mix the Colours of Today’s Sky|Mix the Colours of Today’s Earth|Make a Colour Card for Your Family|A Little Colour Dictionary|My Day in Colour|My Mini Art Show".split('|');
  const $ = selector => document.querySelector(selector);
  const home = $('#grid');
  const number = location.pathname.match(/lesson-(\d\d)/)?.[1];
  if (!home && (!number || !$('.top'))) return;
  const original = document.title;
  let english = false;
  try { english = localStorage.getItem('kids-color-language') === 'en'; } catch {}
  if (new URLSearchParams(location.search).get("lang")==="en") english=true;
  const t = (zh, en) => english ? en : zh;
  const bar = document.createElement('div');
  bar.className = 'picker';
  bar.innerHTML = '<button lang="zh">中文</button><button lang="en">English</button>';
  (home ? $('.wrap') : document.body).prepend(bar);
  const style = document.createElement('style');
  style.textContent = `
    .picker,.lab-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
    .picker{padding:12px;justify-content:flex-end}
    .picker button,#lab button{cursor:pointer;font:700 17px/1.3 sans-serif;border:1px solid #d9c9b9;background:white;color:#352740;border-radius:24px;min-height:46px;padding:10px 16px}
    .picker [aria-pressed=true],#lab [aria-pressed=true]{background:#412f62;color:white}
    #lab{background:#eee8fc;color:#322349;padding:18px;border-radius:24px;margin:18px auto;text-align:center;max-width:680px}
    #lab h2{margin:0 0 14px;font-size:25px}
    #lab p{font-size:18px;color:inherit;margin:14px auto}
    #lab i{display:block;height:52px;border-radius:16px;margin-bottom:6px}
    #lab button:has(i){border-radius:20px;min-width:26%;padding:8px}
    #lab output{display:block;margin:12px;font:bold 19px sans-serif}
    #lab .sample{display:flex;overflow:hidden;margin:18px auto;border-radius:16px}
    #lab .sample div{display:grid;place-items:center;flex:1;height:106px}
    #lab input{display:block;width:92%;margin:8px auto;height:32px;accent-color:#412f62}
    #lab summary{cursor:pointer;font-weight:bold;padding:10px}
    #lab textarea{width:95%;font:16px sans-serif;margin:10px auto;display:block}
    .guide{max-width:480px;margin:auto;text-align:center;padding:6px 12px;font:17px/1.4 sans-serif}
    .guide button{padding:12px;background:#ffe29c;border:0;border-radius:18px;font:bold 16px sans-serif;cursor:pointer;margin:2px}
    .guide p{margin:8px auto}
    [hidden],html:lang(en) #cloud-fb-note,html:lang(en) .top .lang,html:lang(en) .langs{display:none!important}
    .guide{max-width:420px;padding:0 10px}
    .art img{display:block;width:100%;border-radius:18px}
    .guide p{min-height:4.2em;display:grid;place-items:center;margin:4px auto}
    .guide audio{width:100%;height:46px}
    .guide div:last-of-type{display:flex;justify-content:space-between;align-items:center;gap:4px}
    .guide button{min-width:46px}
    .guide button:disabled{opacity:.45}
    .guide small{display:block}
    video{max-height:72vh}
    .lesson-heading{text-align:center;margin:12px;font:700 18px/1.4 sans-serif}
  `;
  document.head.append(style);
  const lab = document.createElement('section');
  lab.id = 'lab';
  let mode = Number(number || 1) <= 11 ? 0 : Number(number) <= 25 ? 1 : 2;
  const levels = [50,50,50];
  const predictions = [-1,-1,-1], notes = ['','',''];
  function draw() {
    const labels = t(['冰场灯光','雪地阴影','校园海报'],['Rink lights','Snow shadows','School poster']);
    const tasks = t([
      '冰场舞台上有红、绿两盏灯。保持绿光不变，把红光从 0% 调到 100%。两束光重叠处会变成什么颜色？',
      '操场上两块雪样的中心都是同一种灰色。把右边的背景调亮，哪个中心看起来更暗？',
      '为学校科学展设计海报。背景逐渐变亮时，白色小字与背景的对比度会怎样变化？'
    ],[
      'A rink has red and green spotlights. Keep green at full power. Predict the overlap as red rises from 0% to 100%.',
      'Two snow samples in a schoolyard have identical grey centres. Brighten the right surround. Which centre will look darker?',
      'Design a science fair poster. As you lighten the blue background, what happens to the contrast of small white text?'
    ]);
    const choices = t([['变成橙色','变成黄色','变成白色'],['右边','左边','一定一样亮'],['升高','不变','降低']],
      [['Turns orange','Turns yellow','Turns white'],['Right','Left','Always identical'],['Increases','Stays constant','Decreases']]);
    const controls = t(['红光强度','右边背景亮度','蓝色背景亮度'],['Red intensity','Right surround lightness','Blue lightness']);
    const tips = t([
      '红光和绿光相加产生黄光。屏幕模拟的是光，不是颜料。试试 0%、50%、100%，记录 RGB 数值。',
      '右边通常显得更暗。对比效应会改变感受，但两个中心的 RGB 数值始终相同。找出两个背景相同的位置。',
      '背景越亮，白字对比度越低。普通文字的 WCAG AA 标准为至少 4.5 比 1。找出还能达标的最亮背景。'
    ],[
      'Red plus green light makes yellow. This is additive light mixing, unlike paint. Record the RGB values at 0%, 50% and 100%.',
      'The right centre often looks darker. Surrounding light changes perception while both centres stay at RGB (142, 142, 142). Find the setting where the surrounds match.',
      'White text loses contrast as the background gets lighter. WCAG AA calls for at least 4.5 to 1 for ordinary text. Find the lightest passing background.'
    ]);
    lab.innerHTML = `<h2>${t('色彩实验室','Colour Lab')}</h2>
      <div class="lab-row tabs">${labels.map((s,i)=>'<button aria-pressed="'+(mode===i)+'">'+s+'</button>').join('')}</div>
      <p>${tasks[mode]}</p>
      <div class="lab-row guesses">${choices[mode].map((s,i)=>'<button aria-pressed="'+(predictions[mode]===i)+'">'+s+'</button>').join('')}</div>
      <div class="sample"></div>
      <label>${controls[mode]} <b></b><input type="range" min="0" max="100" value="${levels[mode]}"></label>
      <output></output><p class="result" aria-live="polite"></p>
      <details><summary>${t('实验笔记 · 比较两次测量并解释结果','Lab notes · Compare two readings and explain the result')}</summary>
      <textarea rows="3" aria-label="${t('实验笔记','Lab notes')}"></textarea>
      <small>${t('笔记仅保留到离开本页。','Copy your notes before leaving this page.')}</small></details>`;
    const slider = lab.querySelector('input'), sample = lab.querySelector('.sample');
    function update() {
      const v = levels[mode] = Number(slider.value);
      lab.querySelector('b').textContent = v+'%';
      const red = Math.round(v*2.55+1e-8);
      const blue = [0.12,0.35,0.88].map(c=>Math.round(255*(v<=50 ? c*v/50 : c+(1-c)*(v-50)/50)));
      const luminance = blue.reduce((sum,c,i)=>{
        const s=c/255;
        return sum+[.2126,.7152,.0722][i]*(s<=.04045?s/12.92:((s+.055)/1.055)**2.4);
      },0);
      const ratio = 1.05/(.05+luminance);
      sample.innerHTML = [
        '<div style="background:rgb('+red+',255,0)"></div>',
        [20,v].map(l=>'<div style="background:hsl(0 0% '+l+'%)"><span style="width:42px;height:42px;background:#8e8e8e"></span></div>').join(''),
        '<div style="background:rgb('+blue.join(',')+');color:white">'+t('校园科学展','Science Fair')+'</div>'
      ][mode];
      lab.querySelector('output').textContent = ['RGB ('+red+', 255, 0)',t('背景亮度 ','Surrounds ' )+'20% / '+v+'%',ratio.toFixed(2)+' ∶ 1 · '+(ratio>=4.5?t('达标','Pass'):t('对比度不足','Below AA'))][mode];
    }
    slider.oninput=update;
    update();
    const area = lab.querySelector('textarea');
    area.value=notes[mode];
    area.oninput=()=>notes[mode]=area.value;
    lab.querySelectorAll('.tabs button').forEach((button,i)=>button.onclick=()=>{
      mode=i;draw();lab.querySelectorAll('.tabs button')[i].focus();
    });
    function check() {
      lab.querySelectorAll('.guesses button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===predictions[mode])));
      lab.querySelector('.result').textContent = predictions[mode] < 0 ?
        t('先预测，再拖动滑块验证。','Make a prediction, then test it with the slider.') :
        (predictions[mode] === [1,0,2][mode] ? t('预测正确！','Good prediction! ') : t('再看一看。','Look again. '))+tips[mode];
    }
    lab.querySelectorAll('.guesses button').forEach((button,i)=>button.onclick=()=>{predictions[mode]=i;check()});
    check();
  }
  let syncGuide = () => {};
  if (number) {
    const video = $('video');
    const stage = $('.stage') || video;
    const panel = document.createElement('section');
    panel.className = 'guide';
    panel.hidden = true;
    panel.innerHTML = `
      <div class="art"></div>
      <p></p>
      <audio controls preload="metadata"></audio>
      <div><button aria-label="Previous slide">‹</button>
      <span></span><button>Read again</button>
      <button aria-label="Next slide">›</button></div>
      <small role="status"></small>`;
    stage.before(panel);
    const audio = panel.querySelector('audio');
    const art = panel.querySelector('.art');
    const [prev,again,next] = panel.querySelectorAll('button');
    const status = panel.querySelector('small');
    let slides, loading, index=-1, frame, until=null;
    function show(i) {
      if (index===i) return;
      index=i;
      Array.from(art.children).forEach((img,j)=>img.hidden=j!==i);
      panel.querySelector('p').textContent=slides[i].caption;
      panel.querySelector('span').textContent=(i+1)+' / '+slides.length;
      prev.disabled=i===0;
      next.disabled=i===slides.length-1;
    }
    function update(){
      if (!slides) return;
      const time=audio.currentTime;
      if (until!==null && time>=until && !audio.seeking) {
        until=null;
        audio.pause();
        audio.currentTime=slides[index].start;
        return;
      }
      let i=0;
      while (i+1<slides.length && time+.00001>=slides[i+1].start) i++;
      show(i);
    }
    function tick(){
      cancelAnimationFrame(frame);
      update();
      if (!audio.paused) frame=requestAnimationFrame(tick);
    }
    audio.onplay=tick;
    audio.onpause=()=>cancelAnimationFrame(frame);
    audio.ontimeupdate=audio.onseeked=update;
    audio.onseeking=()=>{
      if (until!==null && Math.abs(audio.currentTime-slides[index].start)>.08) until=null;
      update();
    };
    audio.onended=()=>until=null;
    audio.onerror=()=>status.textContent='Audio unavailable. Reload to try again.';
    function jump(i,repeat=false){
      if (!slides || !slides[i]) return;
      until=repeat?slides[i].end:null;
      show(i);
      audio.currentTime=slides[i].start;
      if(repeat) audio.play().catch(()=>status.textContent='Press play to listen.');
    }
    prev.onclick=()=>jump(index-1);
    next.onclick=()=>jump(index+1);
    again.onclick=()=>jump(index,true);
    async function load(){
      if(loading || slides) return;
      loading=true;
      status.textContent='Loading pictures…';
      try {
        const response=await fetch('english.json');
        if(!response.ok) throw Error();
        const lesson=(await response.json())[Number(number)-1];
        if(panel.hidden) return;
        for (const slide of lesson.slides) {
          const img=new Image();
          img.hidden=true;
          img.alt=slide.caption;
          img.src=slide.image;
          art.append(img);
        }
        await Promise.all(Array.from(art.children,img=>img.decode()));
        slides=lesson.slides;
        show(0);
        audio.src=lesson.audio;
        status.textContent='';
        audio.hidden=false;
      } catch {
        art.replaceChildren();
        status.textContent='Pictures unavailable. Tap here to retry.';
        status.onclick=load;
      } finally { loading=false; }
    }
    audio.hidden=true;
    window.addEventListener('pagehide',()=>audio.pause());
    video.addEventListener('play',()=>{if(english) video.pause()});
    syncGuide=()=>{
      const locked=!!window.unlockEpisode;
      panel.hidden=!english || locked;
      stage.hidden=english || locked;
      if ($('.hint')) $('.hint').hidden=english || locked;
      if (!panel.hidden) {
        video.pause();
        load();
      } else {
        audio.pause();
        if (!locked && !video._kidsCloud) window.kidsCloudAttach(video);
      }
    };
    if ($('#btn-en')) {
      for (const lang of ['en','zh']) $('#btn-'+lang).onclick=()=>bar.querySelector('[lang='+lang+']').click();
    }
  }

  if (home) {
    $('.hero').after(lab);
    $('.card[href="lesson-32.html"]').href = 'lesson-32-bilingual.html';
  } else {
    const heading = document.createElement('div');
    heading.className = 'lesson-heading';
    $('.top').after(heading);
    document.body.append(lab);
  }
  const gate = document.createElement('form');
  if (window.unlockEpisode) {
    gate.style.cssText = 'text-align:center;padding:20px;line-height:2';
    gate.innerHTML = '<label><span></span><br><input required autocomplete="off" style="font:18px monospace;width:155px;padding:10px"></label> <button style="font:18px sans-serif;padding:10px"></button><div role="status"></div>';
    $('.lesson-heading').after(gate);
    gate.onsubmit = async event => {
      event.preventDefault();
      const status = gate.querySelector('[role=status]');
      try {
        if (await window.unlockEpisode(gate.querySelector('input').value)) {
          gate.remove();
          render();
        } else status.textContent = t('观看码不正确，请再试一次。','Incorrect code. Please try again.');
      } catch {
        status.textContent = t('请用 HTTPS 打开网站。','Please open the site over HTTPS.');
      }
    };
  }
  function render() {
    if (window.unlockEpisode) {
      gate.querySelector('span').textContent = t('请输入本课观看码','Enter this lesson’s access code');
      gate.querySelector('button').textContent = t('解锁','Unlock');
      gate.querySelector('[role=status]').textContent = '';
    }
    document.documentElement.lang = t('zh-CN','en');
    [...bar.children].forEach((b,i) => b.setAttribute('aria-pressed',String(i === Number(english))));
    if (home) {
      document.title = t(original,'Colour Studio · 36 Colour Experiments');
      $('h1').textContent = t('玩转色彩','Colour Studio');
      $('.brand').lastChild.textContent=t(' The Academy of Color Observation · 色彩观察学院 · 晨霞子',' The Academy of Color Observation');
      $('.sub').textContent = t('36个神奇的颜色实验','36 Colour Experiments');
      $('.sub + p').textContent = t('探索光、颜料和视觉。无需注册或下载。','Investigate light, pigments and perception. No account or app needed.');
      document.querySelectorAll('.pill').forEach((p,i) => {
        p.textContent = t(['加拿大 6–8 年级','欢迎所有同学','前 3 课免费','可跳着学'][i],['Grades 6–8','Canada','First 3 lessons free','Learn in any order'][i]);
      });
      $('.note').textContent = t('先做预测，再改变一个变量，记录实验结果。','Predict, change one variable, then use your observations to explain the result.');
      $('.bigbtn').textContent = t('开始第 01 课 · 红色遇见黄色','Start lesson 01 · Red Meets Yellow');
      $('.wrap > h2').textContent = t('36 课目录','All 36 lessons');
      $('.lead').textContent = t('前3课免费开放，从第4课起每课需输入对应的观看码。英语模式提供录制好的英文讲解。','Lessons 1–3 are open. From lesson 4, enter the code for each lesson. English mode includes recorded narration for all 36 lessons.');
      $('.unit').hidden = true;
      $('footer').textContent = t('色彩观察学院 · 儿童色彩实验室','Color Observation Academy · Kids');
      document.querySelectorAll('.card').forEach((card,i) => {
        const [n,title,,ready] = lessons[i];
        card.querySelector('h3').textContent = t(title,titles[i]);
        card.querySelector('.meta span').textContent = t('第 '+n+' 课','Lesson '+n);
        card.querySelector('.meta span:last-child').textContent = ready === true ?
          (Number(n) >= 4 ? t('需观看码','Code required') : t('可以播放','Watch')) :
          ready === 'pending' ? t('待确认','Pending') : t('即将开放','Coming soon');
      });
    } else {
      document.title = t(original,'Lesson '+number+' · '+titles[Number(number)-1]);
      $('.top a').textContent = t('← 返回','← Lessons');
      $('.lesson-heading').textContent = document.title;
    }
    syncGuide();
    draw();
  }
  [...bar.children].forEach((b,i) => b.onclick = () => {
    english = !!i;
    try { localStorage.setItem('kids-color-language',t('zh','en')); } catch {}
    render();
  });
  render();
  window.addEventListener('pageshow',event => {
    if (!event.persisted) return;
    try { english = localStorage.getItem('kids-color-language') === 'en'; } catch {}
    render();
  });
})();
