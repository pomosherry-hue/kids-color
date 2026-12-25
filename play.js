(() => {
  const titles = "Red Meets Yellow|Yellow Meets Blue|Red Meets Blue|How Many Oranges Can You Mix?|Where Does Green Come From?|A World of Blue|Brown Comes from Mixing|What Happens When We Add Black?|What Happens When We Add White?|Why Does the Same Red Look Different?|Mix Your Own Colour|Sort Colours from Light to Dark|A White Wall in Sunlight|What Colour Is a Shadow?|The Edges of Shadows|Bright and Muted Colours|Warm and Cool Colours|Why Do Distant Mountains Look Blue?|The Colours of Old Clothes|Spot the Most Vivid Colour|Two Different Greens|Sunlight and Shade|Is This Green Warm or Cool?|Pick a Warm Colour for a Room|Pick a Cool Colour for the Sky|Can Colours Fool Us?|Change the Background, Change the Colour?|Find Three Different Reds|Explore Colours Outdoors|Paint an Apple with Three Colours|Mix the Colours of Today’s Sky|Mix the Colours of Today’s Earth|Make a Colour Card for Your Family|A Little Colour Dictionary|My Day in Colour|My Mini Art Show".split('|');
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
    #lab .sample{display:flex;overflow:hidden;margin:18px auto;border-radius:16px}
    #lab .sample div{display:grid;place-items:center;flex:1;height:106px}
    #lab input{display:block;width:92%;margin:8px auto;height:32px;accent-color:#412f62}
    #lab summary{cursor:pointer;font-weight:bold;padding:10px}
    #lab textarea{width:95%;font:16px sans-serif;margin:10px auto;display:block}
    .guide{max-width:480px;margin:auto;text-align:center;padding:6px 12px;font:17px/1.4 sans-serif}
    .guide button{padding:12px;background:#ffe29c;border:0;border-radius:18px;font:bold 16px sans-serif;cursor:pointer;margin:2px}
    .guide p{margin:8px auto}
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
  const slideTimes = [[0, 13.5, 27.4, 36.6, 45.6, 51.3, 65.2, 77.6, 92.6], [0, 26, 49.6, 72.4, 104, 132.1, 156.9, 186.6, 218.4], [0, 37.8, 67.6, 99.3, 131, 163.1, 188.9, 221.3, 260.5], [0, 25, 50, 75, 94.3, 117.9, 141.4, 165, 188.6], [0, 40, 70, 100, 130, 160, 190, 218.9, 258.9], [0, 30, 50, 70, 90, 110, 125, 144.8, 162.6], [0, 34.9, 69.7, 104.6, 139.5, 174.3, 209.2, 244.1, 278.9], [0, 28.8, 52.2, 77.7, 101.5, 126.2, 153.3, 176.7, 204.7], [0, 36.8, 73.7, 110.6, 147.5, 184.4, 221.2, 258.1, 295], [0, 27.7, 56.9, 87.9, 116.4, 146.4, 175.9, 204.7, 233.7], [0, 29.9, 59.8, 88.4, 117.9, 147.1, 178.4, 208.1, 236.9], [0, 41.7, 64.9, 99.3, 131.4, 166.4, 199.4, 232.1, 266.3], [0, 47, 97, 134, 184, 224.7, 271.3, 321.3, 362.1], [0, 30, 61.3, 94.6, 127.9, 151.4, 184.7, 218, 251.4], [0, 41.7, 66.7, 91.7, 113.2, 146.6, 170.5, 199, 226.1], [0, 41.7, 75, 108.3, 141.7, 183.3, 216.7, 248.9, 290.6], [0, 41.7, 66.7, 100, 125, 147.4, 180.8, 202.8, 234.2], [0, 36, 67.4, 104.8, 146.5, 176.3, 214.8, 251.7, 289.8], [0, 33.3, 69.3, 101.7, 133.1, 168.1, 202.7, 238.9, 270.4], [0, 31.1, 59.1, 85.5, 113, 140.7, 174.1, 199.1, 218.6], [0, 33.6, 69.3, 103.3, 144.3, 190.6, 224.7, 259.1, 294.4], [0, 37.3, 71, 102.5, 131.6, 166.1, 200.5, 235.8, 271.8], [0, 35.8, 71.6, 113.2, 136.2, 177.8, 211.2, 237.4, 277.7], [0, 34.6, 67.1, 100, 133.3, 168.3, 202.8, 236.6, 271.5], [0, 36.3, 69.6, 99, 131.9, 173.6, 200.4, 233.4, 265.3], [0, 38.4, 80, 102.3, 133.8, 175.5, 199, 230.8, 262.7], [0, 37.1, 74.1, 111.2, 148.3, 185.3, 222.4, 259.5, 296.5], [0, 37.6, 75.6, 112.5, 147.8, 185.4, 220.5, 257.4, 292.3], [0, 37.2, 74.8, 109.6, 151.3, 178.8, 213.3, 248.6, 282.9], [0, 33.3, 70.2, 105, 138.2, 170.2, 201.1, 235.8, 268.5], [0, 50, 83.3, 101.3, 151.3, 184.6, 202.5, 252.5, 285.8], [0, 30, 54, 96, 130, 150, 175, 200, 250], [0, 41.7, 68.1, 109.8, 136.2, 177.9, 204.3, 246, 272.5], [0, 31.3, 59.6, 92.2, 121.8, 151.8, 183.5, 215.5, 245.5], [0, 34.6, 67.5, 102.8, 140.2, 177.6, 211.7, 245.8, 277.1], [0, 31.3, 67.6, 101.8, 137, 171.6, 204.5, 236.2, 268.7]];
  const guides = ["Can one drop turn red paint orange?|Get red and yellow paint, paper, water, a brush and a palette.|Paint a red square. Use it to compare your mixes.|Add a tiny dot of yellow to red. What changed?|Add more yellow. Is the orange brighter?|Which of your three colours looks warmest?|Paint three samples. Label how much yellow you used.|The mix of red and yellow changed the hue, or colour family.|Which red matches your mix best, an apple, a flower or a maple leaf?", "What will you get if you mix yellow and blue?|Get yellow and blue paint, clean water, paper and a brush.|Paint each colour on its own. Which looks stronger?|Add a dot of blue to yellow. Look for yellow-green.|Add another dot of the same size. How has the green changed?|Add a little more blue. Did the mix get darker?|Sort the samples from yellow to blue. Where would a spruce needle fit?|The paints you choose and how much you use both affect the green.|Label four mixes. Can you make your favourite again?", "How many purples can you make with red and blue?|Get both paints, a brush, water, white paper and a clean palette.|Which colour will stand out if you mix equal amounts?|Mix a little blue into red. Is it reddish purple yet?|Add a second dot of blue. Compare the two samples.|Try more blue than red. Does the violet look cooler or darker?|Line up your samples from red to blue. Which neighbours look alike?|Some paints absorb more light together, making a dull purple.|Write a recipe for a purple you might see at sunset.", "How many oranges can you mix from just two paints?|Get red and yellow paint, water, a brush and paper.|Imagine a colour halfway between red and yellow.|Add a little red to yellow. Label your first orange.|Add equal amounts of red each time. Paint squares of the same size.|Now use mostly red. Compare this orange with your first one.|Sort your oranges. Which two look most alike?|How would you tell a friend exactly how to make your mix?|Name three oranges. Trade recipes and compare your results.", "What do a lime, a leaf and a deep lake have in common?|Get blue and yellow paint, a brush, a palette and clean water.|Which paint do you think will take over faster?|Add one dot of blue to yellow. Is the green still close to yellow?|Add a second dot. Does it match a summer leaf?|Add more blue. Is the mix getting closer to teal?|Sort your samples from yellow-green to blue-green.|Compare the ends. Different amounts of the same paints made different greens.|Mix a green for each season. Explain your choices.", "How many blues can you spot around you?|Compare a lake with the sky above it. How do the blues differ?|Paint a patch of pure blue. Save it for comparison.|Add white to make a lighter blue called a tint. Does it look like winter sky?|Mix a speck of black into fresh blue. Compare this darker shade.|Try a touch of yellow or red. Can you shift blue toward green or violet?|Paint a scene in blues. Where does the light hit?|How does the weather change reflections and shadows?|Name your set of blues. Why did you choose each one?", "Where can you find brown in nature?|Compare bark, a leaf and soil. Which brown looks warmest?|Set out red, yellow and blue paint. Keep them separate.|Mix red and yellow to make orange. Save a sample.|Stir in a speck of blue. Is the orange less vivid?|Blue can take over fast. Add a little at a time and label each mix.|Which brown has the most blue? Which still looks orange?|Match a piece of bark. Change one paint at a time.|Sketch with three browns. How did you show light and shade?", "Which paint changes most when you add black?|Look in a dim corner. Can you still see colour?|Get red, blue, yellow and black. Save each colour on its own.|Add a dot of black to red. Notice its value, or lightness.|Try blue. Can you tell dark blue from black?|Try yellow. Did you expect it to turn olive green?|Add black slowly. Too much can hide differences between colours.|Look at a brown object in shadow. Would dark brown work better than black?|Paint four steps from light to dark. Record each mix.", "Can white paint make yellow look lighter?|Compare a lemon and a sunflower. Which is paler?|Add white to yellow. Keep plain yellow beside it.|Add the same amount of white each time. Does the colour fade?|Use pale yellow for a bright spot. Where would darker yellow go?|Does the lighter tint make your sketch look sunny?|White adds pigment. Water can let the white paper show through.|Try both methods. Compare the dry samples. Which covers the paper better?|When would you choose a tint over a watery wash?", "Why can two reds look so different?|Get a brush, paper and red, yellow and blue paint. Save some pure red.|Find red objects. Do any look almost orange or purple?|Make two patches of the same red. Change one thing in each.|Warm the first red with a dot of yellow.|Cool the second with a trace of blue. Stop before it turns purple.|Sort the reds from warm to cool. How many steps do you see?|Make a red colour card to match each object.|Describe one red. Can a friend pick it out?", "What feeling would your own colour suggest?|Look at the sky, leaves or water for ideas.|Choose a starting paint. Write down how much you use.|Add a second colour bit by bit. Paint a sample each time.|How did the second colour change the hue?|Add white to a fresh sample. How did the lightness change?|Try a speck of red in green. Is it less vivid?|Give your colour a name that reminds you of a place or a memory.|Compare recipes with a friend. Which paint made the biggest difference?", "Can you sort colours by value, from light to dark?|Find the lightest and darkest blues. These are your end points.|Get five equal cards, blue paint and white paint.|Use the same blue in every mix for a fair test.|Add white in small steps. Aim for five evenly spaced blues.|Let the samples dry in the same light. Wet paint can look different.|Sort them from light to dark. Check each pair.|Squint a little. Where is the biggest jump?|Paint your own five steps. Replace one blue to even them out.", "Can a white wall show several colours at once?|Stay in one spot. Find a white surface in both sun and shade.|Does the brightest patch look creamy or cool?|Compare the shade. What changed besides brightness?|Light still reaches shadows. Can you spot blue or grey?|Hold coloured paper near a white sheet. Watch the reflected light along the edge.|Sort the shades by lightness. Where did the light come from?|Paint the wall with three near-whites. Keep plain white beside them.|Why can a wall look different without changing its paint?", "Are shadows always black?|Compare a shadow with the surface just outside it.|Light from the sky can make shadows on snow look blue-grey.|Leaves can reflect light or let it through. Is the shade green?|Move a coloured card near a shadow. Can you see its colour bounce back?|Find the lightest part of one shadow. Why is it lighter?|Sort the colours by lightness, then by hue.|Paint one shadow using two or three colours.|Which two sources of light affected your shadow? What clues did you find?", "How sharp is the edge of a shadow?|Find the band where light turns to dark. How wide is it?|Under a lamp, hold an object close to paper. Look at the edge.|Keep the lamp still. Lift the object. Does the blurry band grow?|A light that looks larger can make a wider band of partial shade.|Trace one shadow. Are all parts of the object equally close to the paper?|Measure the bands in millimetres. Sort them from sharp to soft.|Draw both edges using the same dark grey.|What did you change? How did it affect the edge?", "Why do some colours stand out more than others?|Find a vivid and a muted version of one hue.|Is the first colour you notice also the lightest?|Muted colours can be light or dark. Can you find both?|Mix in a dot of the opposite colour on the colour wheel.|Try a little orange in blue. Does the blue look duller?|Sort the samples from vivid to muted. Keep their lightness similar.|Paint the same flower twice. Change only the colour intensity.|Which flower draws your eye? How could you use that in a poster?", "Can a colour feel warm or cool?|Find warm reds, oranges and yellows in autumn leaves.|Look for cool blues, greens and purples in water or shade.|Which warm colours suggest a sunny summer afternoon?|Which blue would you choose for a winter morning?|Put a warm colour beside a cool one. Do they stand out more?|Sort your colours from warm to cool. Where does green fit?|Paint the same scene twice. Use warm colours, then cool ones.|How did the mood change? Name two colours that helped.", "Why do distant mountains sometimes look blue?|Compare trees nearby with a far ridge. Where is detail clearer?|Frame a mountain with paper. Find its lightest and darkest colours.|Sketch in layers. Give nearby shapes sharper edges.|Far ridges often look paler. Artists call this atmospheric perspective.|Air scatters light. It can add a blue haze to the view.|Compare clear and hazy days. When is contrast weaker?|Paint three ridges. Soften the contrast as they get farther away.|Which ridge looks farthest? What gives you that clue?", "What can a faded shirt tell you about its past?|Compare a hidden seam with the outside. Which kept more colour?|Sunlight breaks down some dyes. What if only half the shirt got sun?|Washing can remove dye. How could you test that fairly?|Compare denim, cotton and wool. Different dyes can fade at different rates.|Look at cuffs and knees. What happens where fabric rubs?|Did the colour change family or just lose intensity?|Which faded fabrics look good together?|Sketch a patchwork. Why did you put those two pieces together?", "Can you spot the most vivid colour?|Which red has the least hint of grey?|Check the reds under the same light. Did you change your mind?|Try yellow. A light yellow can still look dull.|Which blue looks closest to pure blue paint?|Sort one colour family from vivid to muted. Which pair is tricky?|Add grey to a vivid colour. Does its lightness change too?|Ask a friend to sort five samples. Do you agree?|How did you tell the most vivid colour from the lightest?", "How many greens can you see in one garden?|Look at a young leaf in the light. Which paint would you start with?|Is an older leaf darker, or a little bluer too?|Mix a green with lots of yellow. Test it on white paper.|Make a cooler green by adding blue a little at a time.|Compare both with a middle green. Which match your leaves?|Step back. Can you still see the differences?|Paint near and distant plants. Save each mix.|How did two greens help you show distance?", "Can one yellow cloth look like two colours?|Compare a bright fold with a dark one where they meet.|Move the cloth into shade. What changed?|In sunlight, look for warm highlights and cool folds.|Mix a yellow for each. Set them side by side.|Hold a white card across the shadow. Does it change too?|Which folds catch light bouncing off other surfaces?|Paint two yellows. Change the lightness first, then the hue.|Label them. How could you show folds in a yellow jacket?", "Can one green look both warm and cool?|Make a yellow-green, a middle green and a blue-green.|Put the middle green beside yellow-green. Which looks cooler?|Now put it beside blue-green. Which looks warmer?|Did you change the middle paint at all?|Warm and cool depend on what you compare. Describe both pairs.|Mix two new greens. Keep their lightness close to the middle one.|Paint a warm landscape and a cool one. Compare the moods.|How did the colour next door change what you saw?", "Which warm colour would you add to a room?|Look for yellow, red and orange in the floor and furniture.|What could a splash of warm colour change?|Sketch the room twice. Keep the window and furniture in place.|Try orange in one sketch and a cool colour in the other.|Hold them at arm's length. What catches your eye?|Check your sample in daylight and under a lamp.|Try using more or less of the warm colour.|Design a school reading corner. How do light and contrast support your choice?", "What blue matches the sky? Always look away from the sun.|Where is the blue paler, up high or near the horizon?|Pick from three cool colours to match each area.|Do clouds or leaves change how the blue looks?|Frame a patch of sky with paper. Keep the sun outside the frame.|Blend deep blue into pale blue with no sharp line.|Check again later. Has the light changed?|Add trees and roofs. Does the blue look different beside them?|Describe today's sky. What would change on a snowy day?", "Can you see colour on a blank card?|Put a red square beside white paper in normal room light.|Look briefly at the red centre. Blink normally. Stop if it feels uncomfortable.|Look at the paper. You might see a pale blue-green shape.|Does the shape fade? That's an afterimage.|Rest your eyes. It's fine to skip this test.|Your eyes adjust to red, so white may look tinted for a moment.|Record the colour and how long it lasted. Seeing no change counts too.|Why did your view change while the paper stayed the same?", "Can two identical greys look different?|Cut two equal squares from the same grey paper.|Put one on black and one on white. Which looks lighter?|Put both on the same background. Do they match now?|Swap the backgrounds. What does that tell you?|Try orange on blue and on cream. What changes?|Lay one grey strip across both backgrounds. Compare its ends.|Design two backgrounds that make one patch look different.|This is simultaneous contrast. Try the snow shadow slider.", "Compare a tomato, a rose and a brick. Are their reds the same?|Paint a sample for each in the same light.|Compare the tomato and rose. Which looks more orange or purple?|What makes the brick look less vivid?|Sort the reds by warmth, then by intensity.|Change one paint at a time. Save the earlier mixes.|Name each colour without saying red.|Sketch the objects. Show how their surfaces differ.|Can a friend match your colours to the objects? Which was hardest?", "What colours are hiding outside your window?|Look away from the sun. Find a bright patch, some shade and a tiny spot of colour.|Move to another safe spot. What stands out now?|Compare the ground in light and shade.|Paint three small samples. Note the time and weather.|Add an object and its shadow. How do their colours compare?|Step back. Which details blend together?|Sketch the view again using blocks of colour instead of outlines.|What surprised you? How could you check tomorrow?", "How can three colours make an apple look round?|Find the brightest spot, the middle shade and the darkest area.|Test three pencils on scrap paper. Try a warm light colour and two reds.|Draw a faint outline. Mark the bright spot first.|Curve your light strokes. Leave some white paper showing.|Wrap the middle red around the bright spot.|Deepen the shaded side. Blend the edges gently.|Compare your drawing with the apple. Is the light coming from the right side?|Where would the apple cast a shadow?", "Mix colours for today's sky. Look away from the sun.|Compare the horizon with the sky above. Find warm light near clouds.|Get blue, white, yellow and red. Keep warm and cool mixes apart.|Test pale blue on paper. Do you need more white?|Mix a warm peach for the horizon. Keep it separate.|Try soft violet or grey for cloud shadows. Line up the three colours.|Paint a small sky. Change lightness slowly to show distance.|Has the view changed since you started?|Note the date and weather. Compare with another day.", "Grandma watered the flowers. Why does the soil near the roots look darker?|Compare the dry path, damp soil and pale grey stone.|Put soil from one spot into two white dishes. Wet just one sample.|Which looks darker? Get paper, a brush and washable paint.|For dry soil, mix yellow ochre with a little brown and white.|Add more brown to show wet soil.|Mix white and a speck of black for the stone.|Paint the path. Add dark earth near the roots.|Show someone your painting. Where did the darkest brown come from?", "Make a card for someone you know. What reminds you of them?|Look at fabrics and objects. What memories do their colours bring back?|Mix samples. Compare their lightness and intensity.|Choose a main colour, a second colour and a small accent.|Sketch your plan. Leave room for a message.|Paint the largest area first. Let it dry before adding the accent.|Step back. Does the accent catch your eye?|Tell the person why you chose these colours.|Which colour did they see first? Was it the one you expected?", "Start a colour dictionary. How can a name help someone picture a colour?|Find a green that represents a leaf in light and shade.|Paint two samples. Label the object, hue, lightness and intensity.|Describe what makes your green different.|Look at a grey stone. Can you see warm or cool hints?|Add the stone, a colour sample and a mixing recipe.|Try a fallen leaf. Compare its orange with your green.|Sort by hue or lightness. Explain your rule.|Can a friend find a colour from your description alone?", "What colours will you notice today?|Sketch a morning colour. Write down the time.|Compare a bright object and its shadow. Has either changed?|At noon, find a new colour. Note the weather and where light comes from.|Revisit a familiar view. Check shadows and reflected light.|Compare an evening colour with the morning in the same spot.|Sort by time. Where did lightness change most?|Explain one change using time, weather or a nearby surface.|Tell your day's story in three colours. Which one sums it up?", "Plan a small show. Choose three pieces that tell a story.|Try different orders. How does the first piece affect the next?|Pick a centrepiece. How does its strongest colour draw the eye?|Check the background. Give each piece enough space.|Hang the work at eye level. Add a title and one observation to each.|Practise explaining one choice using hue, lightness or intensity.|Ask a visitor what connects the pieces. Listen first.|What would you change after hearing their ideas?|Which experiment would you try again? What new question would you ask?"];
  const narration = [[[0.0, 2.8033], [2.9433, 8.97], [9.31, 13.1783], [13.1783, 16.9666], [17.0866, 20.07], [20.6333, 23.0433], [23.1433, 26.6966], [26.74, 30.8233], [31.2333, 36.4966]], [[0.0, 2.4667], [2.7667, 7.3], [7.5, 11.1567], [11.4767, 15.5033], [15.7067, 20.3733], [20.8267, 24.39], [24.7233, 29.77], [30.1333, 34.51], [34.72, 38.4167]], [[0.0, 2.7067], [2.8233, 8.35], [8.5433, 12.02], [12.29, 16.43], [16.5933, 20.3133], [20.38, 24.92], [25.2633, 30.0367], [30.4567, 34.5867], [34.9333, 38.09]], [[-0.0, 3.3034], [3.77, 8.5767], [8.86, 12.1234], [12.4667, 16.0], [16.0, 21.36], [21.7034, 26.24], [26.3134, 29.7184], [29.7367, 33.11], [33.11, 37.5467]], [[-0.0, 4.2467], [4.5267, 9.4067], [9.6867, 12.2134], [12.35, 17.2634], [17.5734, 20.9367], [21.0, 24.8534], [25.16, 28.7434], [28.98, 34.0967], [34.4334, 38.3667]], [[0.0, 2.42], [2.6233, 6.59], [6.63, 10.43], [10.7567, 15.8833], [16.0867, 21.06], [21.3133, 26.9667], [27.3333, 30.61], [30.81, 34.19], [34.3767, 37.89]], [[0.0, 2.1833], [2.53, 7.5933], [7.97, 12.5767], [12.81, 16.6033], [16.8267, 20.3], [20.7333, 25.9967], [26.02, 29.9533], [30.16, 34.11], [34.3833, 38.3567]], [[0.0, 2.8766], [3.1533, 6.3466], [6.6766, 12.2766], [12.59, 17.1683], [17.1683, 20.6833], [20.94, 24.67], [24.9833, 29.7366], [29.9766, 34.73], [34.96, 39.5833]], [[0.0, 2.3867], [2.56, 6.0633], [6.16, 9.7433], [9.94, 14.67], [14.8667, 19.33], [19.4033, 22.1183], [22.1367, 26.6167], [26.69, 31.7367], [31.8733, 34.9933]], [[-0.0, 2.3834], [2.71, 8.93], [9.0734, 13.2734], [13.2734, 17.7867], [17.91, 20.6934], [21.0467, 25.3767], [25.4367, 29.9567], [30.0634, 33.42], [33.5, 36.2834]], [[-0.0, 2.8967], [3.18, 6.8834], [7.6134, 11.0267], [11.0567, 15.0834], [15.5667, 18.0934], [18.33, 22.6767], [22.8667, 26.3834], [26.8734, 30.9534], [31.3, 35.81]], [[0.0, 3.6033], [3.9366, 8.4666], [8.82, 13.1066], [13.3, 16.8633], [16.9433, 22.3033], [22.5766, 27.1166], [27.2866, 30.535], [30.5433, 34.0633], [34.0633, 38.3633]], [[-0.0, 2.8467], [2.8467, 8.0434], [8.2234, 10.9834], [11.4767, 15.2767], [15.53, 19.41], [19.75, 25.1267], [25.1867, 29.3367], [29.6634, 34.38], [34.6034, 38.0034]], [[-0.0, 1.7134], [2.1967, 5.48], [5.81, 9.99], [10.31, 14.6934], [15.36, 19.9967], [20.19, 24.3667], [24.6034, 27.6167], [27.74, 31.6567], [31.6834, 36.6567]], [[-0.0, 2.37], [2.6967, 6.71], [6.8334, 11.4334], [11.5167, 16.4734], [16.75, 21.1334], [21.26, 26.42], [26.9334, 31.4167], [31.6967, 34.86], [35.1234, 38.5334]], [[0.0, 2.7666], [3.2533, 6.6266], [7.0066, 10.1266], [10.42, 14.4433], [15.1733, 18.5533], [18.6033, 22.0933], [22.3733, 27.3333], [27.47, 32.1166], [32.2333, 36.4516]], [[0.0, 2.4917], [2.5384, 7.4117], [7.5984, 12.195], [12.6484, 16.3517], [16.5884, 19.1517], [19.4984, 23.5617], [23.7617, 28.6317], [28.8117, 33.935], [34.135, 37.9984]], [[-0.0, 2.8167], [2.93, 7.7734], [7.93, 12.5884], [12.6034, 16.7434], [16.87, 22.7367], [23.1367, 27.2], [27.48, 31.8767], [32.0834, 37.0667], [37.5067, 41.1867]], [[-0.0, 3.1367], [3.4167, 7.8167], [7.93, 13.02], [13.3434, 17.6234], [17.8467, 24.02], [24.2534, 28.5534], [28.7467, 32.3534], [32.5434, 35.1434], [35.2267, 39.3534]], [[0.0, 2.2833], [2.5633, 5.05], [5.19, 8.9866], [9.1666, 12.8533], [13.0966, 16.15], [16.2666, 21.1133], [21.2666, 25.5566], [25.8966, 29.24], [29.5433, 33.15]], [[-0.0, 2.78], [3.0, 7.45], [7.74, 11.2134], [11.41, 15.5134], [15.5134, 19.5634], [19.7034, 23.8234], [23.96, 27.0267], [27.13, 31.0267], [31.0867, 33.82]], [[0.0, 2.7933], [3.07, 6.44], [6.58, 9.4967], [9.95, 14.21], [14.4633, 17.83], [17.83, 21.9233], [22.3667, 25.8767], [25.9767, 30.31], [30.6433, 34.5]], [[0.0, 2.87], [3.42, 7.21], [7.41, 11.47], [11.7867, 15.42], [15.6633, 17.6367], [17.8633, 22.39], [22.5333, 26.4367], [26.57, 30.6633], [30.9467, 33.8867]], [[-0.0, 2.7434], [2.8734, 6.9734], [7.4167, 10.17], [10.3067, 14.88], [14.9434, 18.6734], [18.74, 22.0467], [22.24, 25.15], [25.4767, 28.66], [28.8667, 34.47]], [[0.0, 4.1766], [4.4233, 8.35], [8.5766, 12.1166], [12.2066, 15.29], [15.3166, 19.7266], [19.8166, 23.6183], [23.6183, 26.595], [26.6066, 30.8333], [31.1033, 35.1666]], [[-0.0, 2.16], [2.53, 6.4967], [6.8167, 12.6834], [12.7767, 16.4967], [16.72, 20.06], [20.7634, 24.09], [24.3767, 28.49], [28.69, 33.76], [34.0567, 37.2667]], [[0.0, 2.4667], [2.77, 6.0617], [6.07, 9.7333], [9.9633, 13.3333], [13.3833, 16.65], [16.7967, 20.81], [20.97, 25.5733], [25.8333, 29.7567], [30.5567, 35.1233]], [[0.0, 5.0367], [5.04, 7.53], [7.9233, 12.6467], [12.7833, 14.9567], [15.39, 18.8167], [18.9, 23.16], [23.4833, 26.0567], [26.1433, 29.7133], [29.88, 34.0033]], [[0.0, 2.365], [2.3766, 8.6], [8.87, 12.41], [12.6233, 15.3433], [15.53, 19.2466], [19.4533, 23.8366], [23.9733, 27.4633], [27.6666, 31.84], [31.99, 35.1033]], [[-0.0, 3.19], [3.4167, 7.7], [7.91, 13.76], [13.8334, 17.8167], [17.8867, 21.6067], [21.6967, 24.2067], [24.4467, 27.94], [28.05, 32.5734], [32.98, 35.06]], [[0.0, 3.9133], [3.9133, 8.93], [9.0433, 15.28], [15.3766, 18.8633], [19.04, 22.8566], [22.9833, 28.73], [28.9233, 34.1366], [34.3233, 36.7466], [36.9733, 40.5633]], [[-0.0, 4.8467], [5.11, 9.4767], [9.7, 15.0134], [15.3067, 19.67], [19.9767, 24.4], [24.5634, 27.0167], [27.2067, 30.1934], [31.05, 34.7167], [35.0, 39.3767]], [[-0.0, 3.53], [3.7867, 8.6534], [8.9067, 12.7467], [13.0934, 17.36], [17.56, 20.83], [20.8767, 25.66], [25.7034, 28.7767], [29.0534, 31.81], [32.01, 35.8834]], [[-0.0, 4.8267], [5.1367, 9.0], [9.0534, 14.5734], [15.21, 17.5167], [17.5334, 21.5434], [21.87, 25.5934], [25.7734, 29.69], [29.8067, 33.61], [33.7467, 36.8234]], [[0.0, 2.0366], [2.4133, 5.3833], [5.52, 9.6966], [10.07, 15.2466], [15.5766, 20.07], [20.3333, 23.9666], [24.1666, 27.9166], [28.1633, 33.2533], [33.5466, 37.8933]], [[0.0, 4.35], [4.3566, 8.56], [8.73, 13.3733], [13.53, 17.0933], [17.9366, 22.9], [23.15, 28.1833], [28.5266, 32.8366], [33.2, 36.0233], [36.0666, 40.627]]];
  // The lesson's original video clock still selects the illustrated page.
  // Clip offsets refer to the unmodified Hallie recording for this lesson.
  let syncGuide = () => {};
  if (number) {
    const video = $('video');
    const bilingual = !!$('#btn-en');
    const times = slideTimes[Number(number)-1];
    const lines = guides[Number(number)-1].split('|');
    const offsets = narration[Number(number)-1];
    const panel = document.createElement('div');
    panel.className = 'guide';
    panel.innerHTML = '<div><button>Play English</button> <button>Read again</button></div><p></p><small role="status"></small>';
    if (!bilingual) video.before(panel);
    const [play,repeat] = panel.querySelectorAll('button');
    const status = bilingual ? $('.hint') : panel.querySelector('small');
    const normalHint = () => bilingual ? 'Use the buttons above for audio and captions.' : '';
    let enabled=false, last=-1, generation=0, context, loading, source;
    function stop() {
      generation++;
      if (source) { source.stop(); source.disconnect(); source=null; }
      last=-1;
    }
    function prepare() {
      if (!enabled) return;
      const AudioEngine=window.AudioContext || window.webkitAudioContext;
      if (!AudioEngine) throw new Error('Audio is unavailable');
      context ||= new AudioEngine();
      if (context.state!=='running') context.resume().catch(()=>{});
      if (!loading) {
        loading=fetch('narration/lesson-'+number+'.mp3').then(res=>{
          if (!res.ok) throw new Error('Audio failed to load');
          return res.arrayBuffer();
        }).then(bytes=>context.decodeAudioData(bytes)).catch(err=>{
          loading=null;
          throw err;
        });
      }
      return loading;
    }
    function read(force=false) {
      if (!enabled) return;
      const i=Math.max(0,times.filter(t=>t<=video.currentTime+.05).length-1);
      panel.querySelector('p').textContent=(i+1)+' / '+times.length+' · '+lines[i];
      if (!force && (i===last || video.paused || video.seeking)) return;
      stop();
      last=i;
      const id=generation;
      async function start() {
        const audio=await prepare();
        if (id!==generation || !enabled) return;
        if (context.state!=='running') {
          status.textContent='Tap to hear the English narration.';
          return;
        }
        const [from,to]=offsets[i];
        source=context.createBufferSource();
        source.buffer=audio;
        source.connect(context.destination);
        source.start(0,from,to-from);
        status.textContent=normalHint();
      }
      start().catch(()=>{
        if (id===generation) {last=-1;status.textContent='Audio could not load. Tap to retry.';}
      });
    }
    status.onclick=()=>{if(enabled && status.textContent!==normalHint()) read(true)};
    function activate() {
      if (!enabled) return;
      if (!context || context.state!=='running') {
        try { prepare()?.catch(()=>{}); } catch {}
      }
    }
    for (const type of ['touchend','click','keydown']) document.addEventListener(type,activate,true);
    play.onclick=()=>{
      if (!video.paused) {video.pause();return}
      if (video.ended) video.currentTime=0;
      video.play().catch(()=>{stop();status.textContent='Use the video play button to start.'});
      read(true);
    };
    repeat.onclick=()=>read(true);
    video.addEventListener('play',()=>{play.textContent='Pause';read()});
    video.addEventListener('pause',()=>{play.textContent='Play English';stop()});
    video.addEventListener('timeupdate',()=>read());
    video.addEventListener('seeking',stop);
    video.addEventListener('seeked',()=>read());
    video.addEventListener('volumechange',()=>{if(enabled && !video.muted) video.muted=true});
    window.addEventListener('pagehide',stop);
    syncGuide=()=>{
      enabled = english && !window.unlockEpisode;
      panel.hidden=!enabled;
      video.muted=english;
      stop();
      if (enabled) {
        status.textContent=normalHint();
        read();
      }
    };
    if (bilingual) {
      // Both sets of language buttons control the same narration.
      for (const lang of ['en','zh']) $('#btn-'+lang).addEventListener('click',()=>{
        if (window.unlockEpisode || english===(lang==='en')) return;
        english=lang==='en';
        try {localStorage.setItem('kids-color-language',lang)} catch {}
        render();
      });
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
      $('.sub').textContent = t('36个神奇的颜色实验','36 Colour Experiments');
      $('.sub + p').textContent = t('探索光、颜料和视觉。无需注册或下载。','Investigate light, pigments and perception. No account or app needed.');
      document.querySelectorAll('.pill').forEach((p,i) => {
        p.textContent = t(['加拿大 6–8 年级','欢迎所有同学','前 3 课免费','可跳着学'][i],['Grades 6–8','Canada','First 3 lessons free','Learn in any order'][i]);
      });
      $('.note').textContent = t('先做预测，再改变一个变量，记录实验结果。','Predict, change one variable, then use your observations to explain the result.');
      $('.bigbtn').textContent = t('开始第 01 课 · 红色遇见黄色','Start lesson 01 · Red Meets Yellow');
      $('.wrap > h2').textContent = t('36 课目录','All 36 lessons');
      $('.lead').textContent = t('前3课免费开放，从第4课起每课需输入对应的观看码。英语模式提供录制好的英文讲解。','Lessons 1–3 are open. From lesson 4, enter the code for each video. English mode includes recorded narration for all 36 lessons.');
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
      $('.lesson-heading').textContent = document.title + (number === '32' ? '' : t('',' · English slide guide'));
      if (!window.unlockEpisode && $('#btn-en')) {
        $('.hint').textContent = t('上方按钮切换音轨和字幕','Use the buttons above for audio and captions.');
        $(t('#btn-zh','#btn-en')).click();
      }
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
