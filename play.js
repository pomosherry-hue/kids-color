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
    .picker{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
    .picker{padding:12px;justify-content:flex-end}
    .picker button{cursor:pointer;font:700 17px/1.3 sans-serif;border:1px solid #d9c9b9;background:white;color:#352740;border-radius:24px;min-height:46px;padding:10px 16px}
    .picker [aria-pressed=true]{background:#412f62;color:white}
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
    $('.card[href="lesson-32.html"]').href = 'lesson-32-bilingual.html';
  } else {
    const heading = document.createElement('div');
    heading.className = 'lesson-heading';
    $('.top').after(heading);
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
  // Watch, New words and Play for each lesson (extras.js)
  let extras = () => {};
  if (number) {
    const box = document.createElement('main'), nav = document.createElement('nav');
    box.className = 'kx'; nav.className = 'kn'; box.hidden = nav.hidden = true;
    document.body.append(box, nav);
    const hide = document.createElement('style');
    hide.textContent = 'body{padding-bottom:96px!important}body.kc .lesson-heading~:not(.kx,.kn){display:none!important}body.kc{background:#fdf5e6!important}body.kc :is(video,.stage,.langs,.hint,.guide){display:none!important}body.kc .top a{color:#6b3d00!important}body.kc .lesson-heading{color:#35271b}';
    document.head.append(hide);
    const icon = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
    const tabs = [['watch','观看','Watch','M8 5l11 7-11 7z'],['words','生词','New words','M4 8h12v12H4zM8 4h12v12'],['play','游戏','Play','M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z']];
    let view = 'watch', shown = '';
    extras = () => {
      if (!window.KC || window.unlockEpisode) return;
      nav.hidden = false;
      nav.innerHTML = tabs.map(([id,zh,en,d]) => '<button data-v="'+id+'" aria-pressed="'+(view===id)+'">'+icon(d)+t(zh,en)+'</button>').join('');
      nav.querySelectorAll('button').forEach(b => b.onclick = () => {
        if (view === b.dataset.v) return;
        view = b.dataset.v; $('video').pause(); $('.guide audio').pause(); VOICE.stop();
        try { speechSynthesis.cancel(); } catch {}
        extras(); scrollTo(0,0);
      });
      document.body.classList.toggle('kc', view !== 'watch');
      box.hidden = view === 'watch';
      $('.lesson-heading').textContent = document.title;
      if (shown === view+english) return;
      shown = view+english; KC.english = english;
      view === 'watch' ? box.replaceChildren() : KC[view](box, Number(number));
    };
    const file = document.createElement('script');
    file.src = 'extras.js'; file.onload = () => extras();
    document.head.append(file);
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
    extras();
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
