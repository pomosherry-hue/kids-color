(() => {
  const titles = "Red Meets Yellow|Yellow Meets Blue|Red Meets Blue|How Many Oranges Can You Mix?|Where Does Green Come From?|A World of Blue|Brown Comes from Mixing|What Happens When We Add Black?|What Happens When We Add White?|Why Does the Same Red Look Different?|Mix Your Own Color|Sort Colors from Light to Dark|A White Wall in Sunlight|What Color Is a Shadow?|The Edges of Shadows|Bright and Muted Colors|Warm and Cool Colors|Why Do Distant Mountains Look Blue?|The Colors of Old Clothes|Spot the Most Vivid Color|Two Different Greens|Sunlight and Shade|Is This Green Warm or Cool?|Pick a Warm Color for a Room|Pick a Cool Color for the Sky|Can Colors Fool Us?|Change the Background, Change the Color?|Find Three Different Reds|Explore Colors Outdoors|Paint an Apple with Three Colors|Mix the Colors of Today’s Sky|Mix the Colors of Today’s Earth|Make a Color Card for Your Family|A Little Color Dictionary|My Day in Color|My Mini Art Show".split('|');
  const $ = selector => document.querySelector(selector);
  const home = $('#grid');
  const number = location.pathname.match(/lesson-(\d\d)/)?.[1];
  if (!home && (!number || !$('.top'))) return;
  const original = document.title;
  let english = false;
  try { english = localStorage.getItem('kids-color-language') === 'en'; } catch {}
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
    .lesson-heading{text-align:center;margin:12px;font:700 18px/1.4 sans-serif}
  `;
  document.head.append(style);
  const lab = document.createElement('section');
  lab.id = 'lab';
  let mode = 0, first = null, second = null, target = 0, answer = null;
  const colors = ['#e53838','#ffda32','#2867cd','#f88717','#269554','#8549bd'];
  const mixes = [[0,3,5],[3,1,4],[5,4,2]];
  function draw() {
    const names = t('红 黄 蓝 橙 绿 紫','Red Yellow Blue Orange Green Purple').split(' ');
    const name = i => names[i] + t('色','');
    const tile = i => `<i style="background:${colors[i]}"></i>${name(i)}`;
    lab.innerHTML = `<h2>${t('色彩游戏室','Color Playroom')}</h2>
      <div class="lab-row"><button aria-pressed="${!mode}">${t('混合颜料','Mix paints')}</button>
      <button aria-pressed="${!!mode}">${t('找颜色','Find a color')}</button></div>
      <p>${mode ? t('找一找：','Can you find ') + name(target) + t('？','?') : t('点两种颜色，看看会调出什么颜色。','Tap two paints to see what they make.')}</p>
      <div class="lab-row choices"></div><output aria-live="polite"></output>`;
    lab.querySelectorAll('button').forEach((b,i) => b.onclick = () => {
      mode = i; draw(); lab.querySelectorAll('button')[i].focus();
    });
    const out = lab.querySelector('output');
    function feedback() {
      if (!mode) {
        out.innerHTML = first === null ? '' : second === null ? name(first) + ' + ?' :
          name(first) + ' + ' + name(second) + ' = ' + tile(mixes[first][second]);
      } else if (answer !== null) {
        out.textContent = answer === target ? t('答对了！','You got it!') :
          t('这是','That’s ') + name(answer) + t('，再试一次！','. Try again!');
        if (answer === target) {
          const next = document.createElement('button');
          next.textContent = t('下一题','Next color');
          next.onclick = () => {
            target = (target + 1 + Math.floor(Math.random()*5)) % 6;
            answer = null; draw(); $('#lab .choices button').focus();
          };
          out.append(' ',next);
        }
      }
    }
    colors.slice(0,mode ? 6 : 3).forEach((color,i) => {
      const b = document.createElement('button');
      b.innerHTML = mode ? `<i style="background:${color}"></i>${i+1}` : tile(i);
      b.setAttribute('aria-label',name(i));
      b.onclick = () => {
        if (mode) answer = i;
        else if (first === null || second !== null) { first = i; second = null; }
        else second = i;
        feedback();
      };
      lab.querySelector('.choices').append(b);
    });
    feedback();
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
      document.title = t(original,'Color Play · 36 Color Experiments');
      $('h1').textContent = t('玩转色彩','Color Play');
      $('.sub').textContent = t('36个神奇的颜色实验','36 Amazing Color Experiments');
      $('.sub + p').textContent = t('每天5分钟，动手发现颜色的秘密。','Discover colors in five minutes a day. No account or app needed.');
      document.querySelectorAll('.pill').forEach((p,i) => {
        p.textContent = t(['适合小学 2–4 年级','欢迎所有小朋友','永久免费','可跳着学'][i],['Grades 2–4','All children welcome','Always free','Learn in any order'][i]);
      });
      $('.note').textContent = t('点大色块看视频，或在下方玩游戏。','Tap a large color card to watch a lesson, or try a game below.');
      $('.bigbtn').textContent = t('开始第 01 课 · 红色遇见黄色','Start lesson 01 · Red Meets Yellow');
      $('.wrap > h2').textContent = t('36 课目录','All 36 lessons');
      $('.lead').textContent = t('前3课免费开放，从第4课起每课需输入对应的观看码。视频为中文，第32课可切换中英文。','Lessons 1–3 are open. From lesson 4, enter the code for each video. Videos are in Mandarin. Lesson 32 also has English audio and captions.');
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
      $('.lesson-heading').textContent = document.title + (number === '32' ? '' : t('',' · Mandarin audio'));
      if (!window.unlockEpisode && $('#btn-en')) {
        $('.hint').textContent = t('上方按钮切换音轨和字幕','Use the buttons above for audio and captions.');
        $(t('#btn-zh','#btn-en')).click();
      }
    }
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
