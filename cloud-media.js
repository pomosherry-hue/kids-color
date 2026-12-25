// A convenience gate for public Pages videos. Direct media URLs remain public.
(() => {
  const hashes = {"04": "e97758cfc65a19386663588b362c3e396cb7e4f6612f5e1cbc7bc6ca0a2db619", "05": "87780e0685339e6420339e66fc4bbe0f026ddd2c20c0e9cf07a70329cc0d8ee8", "06": "c1439222f6503d6446b4282112be0e9b0ff723b57bd5ab2e0bfd0ecd2deb00bf", "07": "f2a8d95883c58aa2816a1a2165b36a9fae58f95f2de49ae68aa7a70d73076dc1", "08": "d006282feed527b0a6bbfd38a6176bb3a4f539352dc66c75124497a0f86c4a74", "09": "bd94396ab8dd38473883ae171167c2951bf268b30cc143028aa22b0f02d8e29a", "10": "e9eec9ade44fe56204813ea11dac37f9298a49f9b02f6580d3fb73c89d9218ab", "11": "b3a7d06d6163a25354a9a6663e5d68634d88e9ee3538e11abd151a2c28ea02b0", "12": "c4db2f22d40a85a85afcb7910daa57de9b246903888d2cc1572a882d05bd5430", "13": "0de0fea5e99dcecc70df516d3caf0dd14d99545d5a01e98112653eb8350401bc", "14": "0cb49ffb57759d4995d5d3d1a8337f8af648198afdb78295802d06dfbcb04462", "15": "4cd2d859ebb977fd3b67665146d54d5c02e550f05e3ebafd0ade40a4d7a3513e", "16": "b07270f78170203081b06fc08a5766e21d71e77d40e78ba8124ad52216153f0d", "17": "b79a5c9b9afc0de01d3ebca531f4b8414280bd0ae8b7b24ab505c492b5097b4c", "18": "efb73b76094213d5aeaa6e09dfaef25ac9709ec9b035db9d576a10a115cc0afe", "19": "eaff6bc5320ea8ff25c33199de4d5c00269e82050c393a9dfc788d91c5de2fc1", "20": "489897ad4091b0f2d65eaba4d77aa25341504c7a48f28e09d8c2511b4457a566", "21": "20171ed28a2c00498dc889535d1f155899a9ae3027fbe945fcc6efcc2f485b96", "22": "4a96b55428f86fbe693f26bfb74c4f4a832d1cf4e7c96ec75950f4eade0e3716", "23": "736868f2ada3f49f83737bcf5ade85296a005966a593435a13c4698661f3aec7", "24": "52d7f6b66d2b6b68e4ffe4dee3af96db9b7c53aca42d401cee4fbe931f0b83fe", "25": "35aba6d13ed798fa3ac0ac2f737fa8c953e137e78c8b2db853caccd0253ebc54", "26": "a243aa1ba4ee1fe31bed27affb76e062cb0ba34b2db9de433e2c96f044051d01", "27": "142d7da541856e39deb572021ae1869a3e3a27348fb30addc2647bf43eef34e6", "28": "8ea5cbdeeecf936c9f85419add175970a3542117ecdb999c2bc3991438001c5d", "29": "039cab839029597a17da2244411da1e5d50a03743d6d21d75b23df32687167e3", "30": "3d770cdbc9973d316a4cda7bb07276bdf46117bb91aedd8e12d8b294c5047799", "31": "362fbffffda368cabba99f8bc2eded4ed0d8a9216b63cd428a38d3109322c219", "32": "d7840d5b587faa0f628b267e0385c2a9aa47ca97388bbfe409b85ad50fa86966", "33": "9af588c11231584ee0563d87a42888283f7a67d0b44b26d082d666b7f96df02d", "34": "70f4ace407b4def5c90bf46bca8ce4d6a96698848301b2e67a301a02530a289a", "35": "24ec95b0baf471aa5f00a7f0498fb129c8a9f3c1e74478e0ff9018a7809d048b", "36": "6d3e35a42f60156a9a0a2f9c77ac179be11add816f1919d4086fe2e029718603"};
  const id = location.pathname.match(/lesson-(\d\d)(?:-bilingual)?\.html$/)?.[1];
  if (!hashes[id]) return;
  const key = 'episode-access-' + id;
  try { if (localStorage.getItem(key) === hashes[id]) return; } catch {}
  const screen = document.createElement('style');
  screen.textContent = 'video,.stage,.langs,.hint,.top .lang {display:none!important}';
  document.head.append(screen);
  const video = document.querySelector('video');
  const preventPlay = () => video.pause();
  video.addEventListener('play',preventPlay);
  video.pause();
  window.unlockEpisode = async code => {
    const bytes = new TextEncoder().encode(code.trim().toUpperCase());
    const digest = await crypto.subtle.digest('SHA-256',bytes);
    const value = Array.from(new Uint8Array(digest),b => b.toString(16).padStart(2,'0')).join('');
    if (value !== hashes[id]) return false;
    try { localStorage.setItem(key,value); } catch {}
    video.removeEventListener('play',preventPlay);
    screen.remove();
    window.unlockEpisode = null;

    return true;
  };
})();
// 视频和封面优先从腾讯云存储加载；打不开或约 6 秒还没出来时，改用本页同目录的备份。
// 第 32 课的 lesson-32-en.mp4 / lesson-32-dual.mp4 云上没有，仍用本站文件。
(function (w) {
  var MEDIA_BASE = 'https://cloud1-d2guejnqud92f5860.storage.tcloudbase.com/';
  var STALL_MS = 6000;

  function fileName(url) {
    return String(url || '').split('?')[0].split('#')[0].split('/').pop();
  }

  function cloudFor(local) {
    var name = fileName(local);
    var m = name.match(/^lesson-(\d{2})\.(mp4|jpg)$/i);
    if (!m) return '';
    var n = m[1];
    var ext = m[2].toLowerCase();
    if (ext === 'mp4') return MEDIA_BASE + 'series/wanzhuan-secai/' + n + '/lesson-' + n + '.mp4';
    return MEDIA_BASE + 'series/wanzhuan-secai/' + n + '/cover.jpg';
  }

  function setPoster(video, cloud, local) {
    if (!video || !cloud) return;
    video.setAttribute('poster', cloud);
    if (!local || local === cloud) return;
    var im = new Image();
    var done = false;
    var timer = setTimeout(function () {
      if (done) return;
      done = true;
      video.setAttribute('poster', local);
    }, STALL_MS);
    im.onload = function () {
      done = true;
      clearTimeout(timer);
    };
    im.onerror = function () {
      if (done) return;
      done = true;
      clearTimeout(timer);
      video.setAttribute('poster', local);
    };
    im.src = cloud;
  }

  function ensureNotice(video) {
    var el = document.getElementById('cloud-fb-note');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'cloud-fb-note';
    el.hidden = true;
    el.style.cssText = 'max-width:480px;margin:8px auto 0;padding:0 16px;font-size:13px;color:#cbbba8;text-align:center;';
    if (video && video.parentNode) video.parentNode.insertBefore(el, video.nextSibling);
    else document.body.appendChild(el);
    return el;
  }

  function showNotice(video, text) {
    var el = ensureNotice(video);
    if (!text) {
      el.hidden = true;
      el.textContent = '';
      return;
    }
    el.hidden = false;
    el.textContent = text;
  }

  function currentUrl(video) {
    return (video && (video.currentSrc || video.getAttribute('src') || '')) || '';
  }

  function setSrc(video, url) {
    var source = video.querySelector('source');
    if (source) source.src = url;
    video.src = url;
  }

  function attachVideo(video, localSrc) {
    if (!video) return;
    var source = video.querySelector('source');
    var local = localSrc || video.getAttribute('data-local-src') || video.getAttribute('src') || (source && source.getAttribute('data-local-src')) || (source && source.getAttribute('src')) || '';
    local = fileName(local) ? (fileName(local).match(/^lesson-/i) ? fileName(local) : local) : local;
    // Prefer a bare lesson-NN.mp4 as the local backup path
    var localFile = fileName(local) || local;
    var cloud = cloudFor(localFile);
    var posterLocal = video.getAttribute('data-local-poster') || video.getAttribute('poster') || '';
    var posterFile = fileName(posterLocal);
    if (posterFile && cloudFor(posterFile)) {
      if (!video.getAttribute('data-local-poster')) video.setAttribute('data-local-poster', posterFile);
      setPoster(video, cloudFor(posterFile), posterFile);
    }

    var state = video._kidsCloud;
    if (!state) {
      state = video._kidsCloud = { bound: false, stallTimer: null };
      video.addEventListener('error', function () { state.fallback(); });
      video.addEventListener('waiting', function () { state.armStall(); });
      video.addEventListener('stalled', function () { state.armStall(); });
      video.addEventListener('canplay', function () { state.clearStall(); });
      video.addEventListener('playing', function () {
        state.clearStall();
        showNotice(video, '');
      });
      state.bound = true;
    }

    state.clearStall = function () {
      if (state.stallTimer) {
        clearTimeout(state.stallTimer);
        state.stallTimer = null;
      }
    };

    state.armStall = function () {
      state.clearStall();
      if (!state.usingCloud) return;
      state.stallTimer = setTimeout(function () {
        state.stallTimer = null;
        if (video.readyState >= 2) return;
        state.fallback();
      }, STALL_MS);
    };

    state.fallback = function () {
      if (!state.usingCloud || !state.local) return;
      state.usingCloud = false;
      state.clearStall();
      showNotice(video, document.documentElement.lang === 'en' ? 'Trying the backup…' : '正在试试本站备份…');
      var t = video.currentTime || 0;
      setSrc(video, state.local);
      video.load();
      var onMeta = function () {
        video.removeEventListener('loadedmetadata', onMeta);
        if (t) {
          try { video.currentTime = t; } catch (e) {}
        }
        video.play().catch(function () {});
      };
      video.addEventListener('loadedmetadata', onMeta);
    };

    state.local = localFile;
    video.setAttribute('data-local-src', localFile);
    if (cloud) {
      state.usingCloud = true;
      setSrc(video, cloud);
      state.armStall();
    } else {
      state.usingCloud = false;
      setSrc(video, localFile);
    }
  }

  function boot() {
    if (window.unlockEpisode || /lesson-\d\d/.test(location.pathname)) return;
    var list = document.querySelectorAll('video');
    for (var i = 0; i < list.length; i++) attachVideo(list[i]);
  }

  w.kidsCloudSrc = function (local) {
    return cloudFor(local) || local;
  };
  w.kidsCloudAttach = attachVideo;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);

if (/\/lesson-\d\d(-bilingual)?\.html$/.test(location.pathname)) {
  const playScript = document.createElement('script');
  playScript.src = 'play.js?v=slides1';
  document.head.append(playScript);
}
