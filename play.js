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
  const slideTimes = [[0,13.5,27.4,36.6,45.6,51.3,65.2,77.6,92.6],[0,26,49.6,72.4,104,132.1,156.9,186.6,218.4],[0,37.8,67.6,99.3,131,163.1,188.9,221.3,260.5],[0,25,50,75,94.3,117.9,141.4,165,188.6],[0,40,70,100,130,160,190,218.9,258.9],[0,30,50,70,90,110,125,144.8,162.6],[0,34.9,69.7,104.6,139.5,174.3,209.2,244.1,278.9],[0,28.8,52.2,77.7,101.5,126.2,153.3,176.7,204.7],[0,36.8,73.7,110.6,147.5,184.4,221.2,258.1,295],[0,27.7,56.9,87.9,116.4,146.4,175.9,204.7,233.7],[0,29.9,59.8,88.4,117.9,147.1,178.4,208.1,236.9],[0,41.7,64.9,99.3,131.4,166.4,199.4,232.1,266.3],[0,47,97,134,184,224.7,271.3,321.3,362.1],[0,30,61.3,94.6,127.9,151.4,184.7,218,251.4],[0,41.7,66.7,91.7,113.2,146.6,170.5,199,226.1],[0,41.7,75,108.3,141.7,183.3,216.7,248.9,290.6],[0,41.7,66.7,100,125,147.4,180.8,202.8,234.2],[0,36,67.4,104.8,146.5,176.3,214.8,251.7,289.8],[0,33.3,69.3,101.7,133.1,168.1,202.7,238.9,270.4],[0,31.1,59.1,85.5,113,140.7,174.1,199.1,218.6],[0,33.6,69.3,103.3,144.3,190.6,224.7,259.1,294.4],[0,37.3,71,102.5,131.6,166.1,200.5,235.8,271.8],[0,35.8,71.6,113.2,136.2,177.8,211.2,237.4,277.7],[0,34.6,67.1,100,133.3,168.3,202.8,236.6,271.5],[0,36.3,69.6,99,131.9,173.6,200.4,233.4,265.3],[0,38.4,80,102.3,133.8,175.5,199,230.8,262.7],[0,37.1,74.1,111.2,148.3,185.3,222.4,259.5,296.5],[0,37.6,75.6,112.5,147.8,185.4,220.5,257.4,292.3],[0,37.2,74.8,109.6,151.3,178.8,213.3,248.6,282.9],[0,33.3,70.2,105,138.2,170.2,201.1,235.8,268.5],[0,50,83.3,101.3,151.3,184.6,202.5,252.5,285.8],[0,30,65.3,99.5,134.4,169.7,205.8,241.6,277.3],[0,41.7,68.1,109.8,136.2,177.9,204.3,246,272.5],[0,31.3,59.6,92.2,121.8,151.8,183.5,215.5,245.5],[0,34.6,67.5,102.8,140.2,177.6,211.7,245.8,277.1],[0,31.3,67.6,101.8,137,171.6,204.5,236.2,268.7]];
  const guides = ["Red meets yellow. Can one small change turn red into orange?|Set out red and yellow paint, white paper, a brush, water and a palette. Keep the blue and white aside.|Paint a pure red square. This is your reference.|Mix a tiny dot of yellow into red. Compare it with the reference.|Add more yellow. Is the orange brighter?|Compare all three. Which looks warmest? Which would you use for a sunset?|Paint three samples yourself. Label how much yellow you added to each one.|Changing the ratio changed the hue. A little yellow shifted the red toward orange.|Compare an apple, a flower and a maple leaf. Which red looks closest to your mixture?","What happens when yellow meets blue? Predict the colour before you mix.|Get yellow and blue paint, clean water, paper and a brush. Leave space for a row of samples.|Paint the two starting colours separately. Which one seems stronger?|Start with yellow and add just a touch of blue. Look for a yellow green.|Add an equal second touch of blue. Notice how the hue shifts toward green.|Keep adding small amounts of blue. Stop before it takes over. What changed besides the hue?|Order your samples from the most yellow to the most blue. Where would you put the colour of a spruce needle?|Yellow and blue pigments can mix to make many greens. Your results depend on the pigments and their proportions.|Make four labelled swatches. Try to recreate your favourite using the same ratio. How close did you get?","Red and blue can make many purples. What might change if you double the blue?|Prepare red and blue paint, a brush, water and white paper. Use a clean palette.|Compare the two pure paints. Predict which will dominate an equal mix.|Mix a small amount of blue into red. Look for the shift toward a reddish purple.|Add another small amount of blue. Compare the result with your first sample.|Now let blue dominate. Is your new violet brighter, darker or just cooler?|Arrange the swatches from red to blue. Which adjacent pair looks most alike?|The proportions affect the hue. Some red and blue pigments also make a muted purple because they absorb more light together.|Make a purple scale. Record a recipe for one violet you might see in a Canadian evening sky.","How many different oranges can you mix with just two paints?|Prepare red and yellow paint, paper, a brush and clean water. Plan for equal sized samples.|Look at pure red and pure yellow. Imagine a colour halfway between them.|Start with yellow and a small amount of red. Label the first orange.|Increase the red in measured steps. Keep the sample size consistent.|Try a red rich mixture. Compare it with the first yellow rich orange.|Arrange your oranges in order. Which two are easiest to confuse?|Choose one mixture. How could a partner reproduce it accurately?|Paint at least three oranges and name them. Trade recipes with a classmate and compare results.","Where does green come from? Think of a lime, a leaf and a deep lake.|Set out blue and yellow paints, a brush and a palette. Keep the water clean.|Compare the two colours before mixing. Which might overpower the other?|Start with yellow and add a dot of blue. This first green leans toward yellow.|Add another measured dot of blue. Compare the new green with a summer leaf.|Try more blue. Notice the shift toward teal. Does the colour also get darker?|Order the samples from yellow green to blue green. Which one belongs in the middle?|Compare both ends. The same two paints can produce different greens when the ratio changes.|Create three greens for spring, summer and autumn. Explain your choices using hue and brightness.","How many blues can you find in the sky, water and shadows around you?|Look at a lake and the sky above it. Do they have the same blue? Identify one difference.|Paint a patch of pure blue as a reference. Keep a little of it untouched.|Add white to make a tint. How much white does it take to suggest a winter sky?|Try a tiny touch of black in a fresh sample. Compare the darker shade with the original.|Shift blue toward green or violet with a small amount of another pigment. Compare the swatches.|Paint a scene using only your blues. Place the lightest one where light hits the surface.|Compare the same view in different weather. What changes in the shadows and reflections?|Name your palette and give one reason for each blue you included.","Where do you see brown? Compare a tree trunk, a fallen leaf and soil.|Find three natural browns. Which looks the warmest? Which looks almost grey?|Set out red, yellow and blue. Keep each colour separate until you need it.|Mix red and yellow into orange. Keep a sample to compare later.|Add a very small amount of blue. Orange begins to lose intensity. Can you see brown yet?|Blue can quickly dominate. Add it in small steps and label each mixture.|Compare your browns. Which contains the most blue? Which still looks orange?|Match a brown to tree bark by adjusting one pigment at a time.|Use three browns in a sketch. Explain how you distinguished the highlight from the shadow.","What happens when black enters a colour mixture? Predict which paint will change most.|Observe dark areas in a room. Are they completely black, or can you still see colour?|Prepare red, blue, yellow and black. Save a pure sample of each bright colour.|Add a tiny amount of black to red. Notice the change in value, or lightness.|Repeat with blue. Can you still distinguish the darkest blue from black?|Try yellow. Notice how quickly it may turn olive. Compare with your prediction.|Add black gradually. Large amounts can hide differences between hues.|Study a shadow on a brown object. Can a dark brown describe it better than pure black?|Make a four step value scale. Record how much black each step needed.","Can yellow get lighter without changing the light source? Let's test white paint.|Compare lemon yellow with a sunflower. Which would you describe as paler?|Mix a little white into yellow. Keep a pure yellow control beside it.|Increase white in equal steps. Compare the lightness and intensity of the samples.|Use a pale yellow for a highlight in a small sketch. Where would a darker yellow go?|A lighter tint can suggest sunlight or softness. Compare your sketch with the original colour.|White paint and water work differently. White adds pigment, while water can let the paper show through.|Make two pale yellows using different methods. Once dry, compare coverage and texture.|White raises the value of a colour. Explain one situation where you would choose a tint over a wash.","Why can two reds look so different? Compare the reds in the picture.|Get a brush, paper and red, yellow and blue paint. Save a patch of pure red.|Find reds in apples, flowers and fabric. Which ones lean toward orange or purple?|Make two patches of the same red. Change only one ingredient in each mixture.|Warm the first red with a tiny amount of yellow. Compare it with the control.|Cool the second red with a trace of blue. Stop before it becomes violet.|Arrange the reds from warm to cool. How many distinct steps can you see?|Make colour cards for the reds you found. Match each one to an object.|Describe one red without naming the object. Could your partner identify the right swatch?","If you invented a colour, what would it look like? Decide what feeling it should suggest.|Look around for inspiration. Choose a colour from the sky, leaves or water.|Choose a base pigment. Write down how much you use so you can repeat the mix.|Add a second colour in small amounts. Paint a sample before changing it again.|Compare the samples. How does the second colour shift the hue?|Add a little white to a fresh portion. How does the value change?|Try a small amount of red in a greenish mix. Does it become more muted?|Give your colour a name that describes a place or a memory.|Compare your recipe with a partner’s. Which ingredient made the biggest difference?","Can you arrange a set of colours by lightness alone? This property is called value.|Identify the lightest and darkest blue. Set those two aside as endpoints.|Prepare five cards and two paints, blue and white. Make the cards the same size.|Start with the same blue for every mixture. This keeps the base pigment constant.|Add white gradually. Aim for five steps without any sudden jumps.|Let the five swatches dry under the same lighting. Wet paint can look different.|Rearrange the swatches from lightest to darkest. Check the gap between each neighbouring pair.|Squint slightly to compare values. Where does the sequence seem uneven?|Paint your own five step scale. Replace one sample to improve the spacing.","Can a white wall have several colours at once? Look at the lit and shaded parts.|Choose one white surface with both sun and shade. Observe it from a fixed position.|Look at the brightest patch. Does it lean toward cream, yellow or a cooler white?|Compare the shaded area. Notice changes in hue as well as brightness.|Shadows still receive indirect light. Look for hints of blue or grey in the shade.|Nearby objects reflect coloured light. Hold coloured paper beside a white sheet and watch the edge.|Arrange your observations from light to dark. Label the likely light source for each sample.|Paint a small section of wall using at least three near whites. Keep pure white for comparison.|Explain how an unchanged surface can look different when the light changes.","What colour is a shadow? Test the idea that every shadow is black.|Choose a patch of shade and compare it with the surface just outside it.|Skylight can give outdoor shadows a blue grey cast. Look for this effect on snow.|Look under leaves. Reflected or transmitted light may give the shade a green tint.|Move a coloured card near a shadow. Does reflected light affect its colour?|Compare two parts of one shadow. Where is the lightest area? What might cause it?|Line up your shadow colours. Group them first by value and then by hue.|Paint a small shadow with two or three colours. Avoid relying on black alone.|Name two light sources that influence your shadow and cite evidence for each.","How sharp is a shadow? Trace its boundary with your eyes.|Find a shadow edge. Look for a narrow or wide transition from light to dark.|Hold an object near the paper under a lamp. Observe the crisp edge.|Move the object away from the paper. Keep the lamp fixed. How wide is the blurred area now?|A larger apparent light source creates a wider region of partial shade. Compare two lamps if available.|Look along a single shadow. Different parts of the object may sit at different distances.|Rank your examples from sharp to soft. Measure each transition in millimetres.|Draw one hard edge and one gradual edge. Use the same dark value in both.|Explain which variable you changed and how it affected the edge.","Why does one colour stand out while another looks quiet? Compare their intensity.|Choose two versions of the same hue. Try to find a vivid one and a muted one.|Find the first colour that catches your attention. Is it also the lightest?|Look at softer colours. A muted colour can still be light or dark.|Mix a tiny amount of a complementary pigment into a bright colour. Check how its intensity changes.|Try orange with blue. Add very little at first to avoid losing the blue entirely.|Arrange your samples from vivid to muted. Try to keep their values similar.|Paint the same flower twice. Change its intensity and keep the shape constant.|Which flower attracts more attention? Explain how a poster designer could use this effect.","Can a colour feel warm or cool? Explore how neighbouring colours influence that impression.|Find a warm group. Compare reds, yellows and oranges with autumn leaves.|Find a cooler group. Look for blues, violets and greens in shade or water.|Warm hues can suggest sunlight. Pick a combination for a late summer afternoon.|Cool hues might suggest a winter morning. Which blue would you choose?|Place a warm swatch beside a cool one. Do they look more distinct together?|Arrange the palette from warm to cool. Discuss where green belongs.|Paint the same subject twice, once in each palette. Keep the composition unchanged.|Describe how the mood changed. Give two colours as evidence.","Why do distant mountains sometimes look blue? Imagine looking across a valley in the Rockies.|Compare nearby trees with the farthest ridge. Where can you see more detail?|Use a paper frame to isolate a distant mountain. Identify its lightest and darkest colours.|Sketch the mountain in layers. Save sharper edges and stronger contrasts for the foreground.|Notice how distant ridges often appear lighter and less saturated. This is atmospheric perspective.|Light scattered through the air between you and the ridge can add a blue haze to the view.|Compare a clear day with a hazy day. Which view has less contrast in the distance?|Paint three ridges. Reduce the contrast and adjust the blue as the distance increases.|Which ridge looks farthest away? Explain the visual clues that created depth.","Compare a well worn shirt with a new one. What can fabric colour tell you about its history?|Find a protected seam and compare it with the outside. Which has retained more colour?|Sunlight can break down some dyes. Predict how a shirt might fade if only half were exposed.|Washing can remove some dye. What would you keep constant in a fair washing experiment?|Different fabrics and dyes respond differently. Compare cotton, denim and wool without assuming one always fades fastest.|Look at high friction areas like cuffs and knees. How does wear affect their colour?|A faded red might look pink, while dark blue becomes pale. Is the main change hue or saturation?|Think about how faded fabric could add texture to a design. Which pieces would work together?|Sketch a patchwork design using old fabric colours. Explain why you placed two particular patches together.","Can you spot the most vivid swatch? Separate colour intensity from lightness.|Start with the red family. Pick the sample that looks least grey.|Place the reds side by side under the same light. Did your choice change?|Repeat with yellow. A bright looking yellow may still have low saturation.|Now compare the blues. Which one looks closest to a pure blue pigment?|Order one colour family from vivid to muted. Identify the most difficult pair to rank.|Add a touch of grey to a vivid mixture. What changes besides saturation?|Make five swatches and ask someone to order them. Compare their sequence with yours.|Explain how you distinguished the most vivid colour from the lightest one.","Can you find two different greens in one garden? Start with a wide view.|Examine a young leaf in the light. Which pigment would you start with to match it?|Compare an older or shaded leaf. Look for a shift toward blue as well as a change in value.|Make a yellow rich green for the brighter leaf. Test it on white paper.|Mix a cooler green separately. Add blue a little at a time.|Compare both samples with a middle green. Which one looks closest to each leaf?|Step back. Do the same green differences remain visible from a distance?|Use your greens to suggest near and distant plants. Keep a sample of each mixture.|Show your landscape. Explain how two different greens help the viewer see depth.","Look at the same yellow cloth in sun and shade. Does its colour appear constant?|Choose a bright fold and a dark fold. Compare the values where they meet.|Move the cloth into shade. What changed even though the material stayed the same?|Observe the sunlit area again. Look for warm highlights and cooler folds.|Make separate matches for the lit and shaded yellows. Compare them side by side.|Use a white card as a reference. Does the card also change across the shadow boundary?|Check the fabric close up. Which folds catch reflected light?|Paint two yellow swatches. Change the value first, then adjust the hue.|Label both samples. How could you show the folds of a yellow jacket using only these colours?","Can the same green look warm in one pair and cool in another?|Make three greens. Let one lean toward yellow and another toward blue. Put a middle green between them.|Compare the middle green with the yellow green. Which seems cooler?|Now compare that same middle green with the blue green. Which seems warmer?|Put all three back together. Did the middle sample physically change?|Colour temperature is relative. Describe the middle green using both comparisons.|Mix two new greens around your reference. Try to keep their lightness similar.|Use the warmer greens in one landscape and cooler ones in another. Compare the moods.|Explain how changing the neighbouring colour influenced your judgement.","Choose one warm colour for a room. Start by looking at what is already there.|Compare yellow, red and orange samples with the floor and furniture. Which colours repeat?|Predict how a warm accent might change the room without covering every wall.|Sketch the same room twice. Leave the furniture and window in the same positions.|Test a warm orange against a cooler option. Look at how each affects the surrounding colours.|Compare the drawings at arm’s length. Where does your eye go first?|Check the sample in natural light. Would it look different under a lamp?|Revise one area of the drawing. Use a smaller or larger amount of the warm accent.|Present your design for a school reading corner. Defend the choice with evidence about light and contrast.","Which cool colour would you choose for today’s sky? Observe away from the sun.|Compare the blue near the horizon with the blue high overhead. Where is it paler?|Choose among three cool swatches. Identify the best match for each part of the sky.|Notice how clouds and nearby leaves affect your impression of the blue.|Use a paper frame to isolate a small patch of sky. Keep the sun outside the frame.|Make a gradient from a deeper blue to a pale tint. Blend the transition gently.|Look again after several minutes. Has the weather or lighting changed?|Add the skyline. Compare how the same blue appears beside trees and rooftops.|Describe today’s sky using hue and value. What would you change for a snowy afternoon?","Can your eyes show you a colour that is not printed on a page? Explore afterimages.|Place a red square beside a blank white card. Use ordinary room light.|If comfortable, look at the centre of the red patch briefly. Blink normally and stop if uncomfortable.|Move your gaze to the white card. Some people see a pale blue green shape.|Compare what you see with the actual blank card. Does the effect fade?|Rest your eyes. Skip this test if it causes discomfort. The effect varies from person to person.|Colour sensitive pathways adapt to stimulation. A neutral field can briefly appear tinted afterwards.|Record the colour and how long it seemed to last. A response of no change is valid too.|Explain why the observation changed even though the white card remained the same.","Can two identical grey squares look different? Compare the centres on black and white.|Cut two squares from one grey sheet. Keep their size and material identical.|Place one on black and the other on white. Which grey appears lighter?|Bring the squares together on the same background. Check whether the difference remains.|Switch the backgrounds and test your prediction again. What does this control reveal?|Try orange on blue and cream. Notice how the surrounding hue changes the impression.|Bridge the two backgrounds with a single grey strip. Compare the two ends.|Design two colour pairs that change the appearance of a central patch. Keep the patch identical.|This is simultaneous contrast. Use the snow shadow experiment to test the effect with a slider.","Can you find three reds in everyday objects? Compare a tomato, a rose and a brick.|Make a separate swatch for each object. Keep them under the same light.|Compare the tomato with the rose. Which red leans toward orange? Which leans toward violet?|Look at the brick. What makes its red look less vivid than the others?|Place all three samples in a row. Rank them by warmth and then by intensity.|Adjust the pigments one at a time. Keep the earlier swatches so you can compare your changes.|Write a descriptive name for each red without using the word red.|Sketch all three objects. Use the different reds to distinguish their surfaces.|Ask a partner to match the swatches to the objects. Explain the most difficult match.","What colours are hiding outside your window? Pick a safe observation spot.|Identify a bright patch, a shaded area and a small accent colour. Look away from direct sun.|Change your viewpoint if it is safe. Which colours become more noticeable?|Look closely at the ground. Compare the same surface in light and shade.|Record three small samples in a field notebook. Label the time and weather.|Add one object and its shadow. Describe how the two colours are related.|Look again from farther away. Which details blend into one colour?|Make a second sketch of the same area. Focus on shapes of colour rather than outlines.|Compare the pages. Which observation surprised you, and how could you test it tomorrow?","How can three colours make an apple look round? Find the light source first.|Locate the highlight, the middle tone and the darkest part of the apple.|Choose three pencils. Test a light warm colour, a mid red and a darker red on scrap paper.|Draw a light outline. Mark the highlight before filling in the shape.|Apply the light colour with curved strokes. Leave some paper showing in the brightest area.|Build the middle tone around the highlight. Follow the curve of the apple.|Deepen the shaded side. Blend the boundary gradually to suggest a round surface.|Compare your drawing with the apple. Does the light seem to come from the correct direction?|Show how the three values created volume. Where might you add a cast shadow?","Mix a palette for today’s sky. Look for more than one blue.|Compare the horizon with the sky overhead. Notice warm colours near the clouds.|Prepare blue, white, yellow and red. Make separate mixing areas for warm and cool colours.|Mix a pale sky blue. Test it on paper before adjusting the amount of white.|Prepare a warm peach for light near the horizon. Keep the mixture separate from the blue.|Add a muted violet or grey for cloud shadows. Arrange all three swatches in order.|Paint a small sky study. Use a gradual change in value to suggest distance.|Hold your study beside the view. What has changed since you began?|Give your palette a date and weather description. Compare it with a different day.","Existing bilingual recording","Make a colour card for someone in your family or community. Think of an object that reminds you of them.|Observe the fabric and the nearby objects. What memory does each colour suggest?|Mix a few samples. Compare their lightness and intensity with the objects.|Choose one main colour, one supporting colour and a small accent. Decide how much space each needs.|Sketch the layout in pencil. Leave space for a short personal message.|Paint the largest area first. Add the accent when the base is dry.|Check the design from a distance. Does the accent draw attention where you intended?|Explain your colour choices to the person receiving the card.|Ask which colour they noticed first. Compare their response with your design goal.","Build a personal colour dictionary. What would make a colour name useful to someone else?|Choose a leaf. Compare its light and dark areas before choosing a representative green.|Paint two samples. Label the object, hue, value and intensity of each.|Write a short definition for your green. What makes it different from another green?|Find a stone or a second object. Look for warm or cool hints in a colour that seems grey.|Record a second entry. Include a swatch and a mixing recipe someone else can follow.|Choose a fallen leaf for a warmer entry. Compare its orange with the earlier green.|Organize the entries by hue or value. Explain the rule you used.|Trade dictionaries with a partner. Can they identify a sample from your description alone?","Track the colours of one day. Start with the light you notice in the morning.|Record a morning colour in your notebook. Add the time and a quick sketch.|Compare a bright object with its shadow. Which has changed since your first observation?|Find a new colour at midday. Note the weather and the direction of the light.|Return to a familiar view. Look for a difference in the shadows or reflected light.|Observe an evening colour. Compare it with your morning sample from the same place.|Arrange your observations in time order. Identify the biggest shift in value.|Explain one change using the time of day, the weather or a nearby surface.|Tell the story of your day using three swatches. Which colour best represents the day?","Curate a small colour exhibition. Choose three pieces that tell a story together.|Arrange the pieces in more than one order. How does the first work affect the next?|Choose a focal piece. Explain how its strongest colour draws attention.|Check the spacing and background. Leave enough space for each work to be seen clearly.|Display the work at a comfortable viewing height. Write a title and one observation for each piece.|Practise a short introduction. Explain a colour decision using hue, value or saturation.|Invite a viewer to identify a connection between the pieces. Listen before giving your explanation.|Compare the feedback with your intention. What would you change in the display?|Reflect on your progress. Choose one colour experiment you would repeat and describe a new question to investigate."];
  let syncGuide = () => {};
  if (number && !$('#btn-en')) {
    const video = $('video');
    const synth = window.speechSynthesis;
    const times = slideTimes[Number(number)-1];
    const lines = guides[Number(number)-1].split('|');
    const panel = document.createElement('div');
    panel.className = 'guide';
    panel.innerHTML = '<div><button>Play English</button> <button>Read again</button></div><p></p><small></small>';
    video.before(panel);
    const [play,repeat] = panel.querySelectorAll('button');
    const status = panel.querySelector('small');
    let last = -1, active, enabled = false;
    function stop() {
      active = null;
      if (synth) synth.cancel();
      last = -1;
    }
    function read(force = false) {
      if (!enabled) return;
      const i = Math.max(0,times.filter(time=>time<=video.currentTime+.05).length-1);
      panel.querySelector('p').textContent = (i+1)+' / '+times.length+' · '+lines[i];
      if (!force && (i===last || video.paused || video.seeking)) return;
      stop();
      last = i;
      const unavailable = 'English voice unavailable. Enable an English voice on your device or follow the text.';
      if (!synth || !window.SpeechSynthesisUtterance) { status.textContent = unavailable; return; }
      const voices = synth.getVoices().filter(v=>/^en[-_]/i.test(v.lang));
      const voice = voices.find(v=>/^en-CA/i.test(v.lang)) || voices.find(v=>v.localService) || voices[0];
      const u = new SpeechSynthesisUtterance(lines[i]);
      active=u;
      u.lang=voice?.lang || 'en-CA';
      if (voice) u.voice=voice;
      u.onerror=()=>{if(active===u) status.textContent=unavailable};
      u.onstart=()=>{status.textContent=''};
      synth.speak(u);
    }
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
      if(enabled) read();
    };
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
      $('.lead').textContent = t('前3课免费开放，从第4课起每课需输入对应的观看码。英语模式使用设备语音讲解图片，第32课有英文配音。','Lessons 1–3 are open. From lesson 4, enter the code for each video. English mode uses your device’s voice for short slide guides. Lesson 32 has recorded English audio and captions.');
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
