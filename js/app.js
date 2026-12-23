/* 云裳记 · 交互与流程 v2（整套衣橱） */
(function (global) {
  'use strict';

  var D = global.D;
  var state = {
    themeId: 'lantern',
    look: 'shisei_C012',
    scene: 'gate',
    acc: 'fan',
    tries: 0,
    unlocked: true,
    followed: true,
    round: 0,
    lastResult: null
  };

  var $ = function (id) { return document.getElementById(id); };
  var toastTimer = null;

  function toast(msg) {
    var el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.className = 'toast show';
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.className = 'toast'; }, 2200);
  }

  function theme() { return D.byId(D.themes, state.themeId); }
  function curLook() { return D.byId(D.looks, state.look); }
  function curScene() { return D.byId(D.scenes, state.scene); }
  function curAcc() { return D.byId(D.accs, state.acc); }

  function paintStage() {
    var holder = $('stageArt');
    if (!holder) return;
    holder.innerHTML = ART.renderStage(state);
  }

  /* ---------- 评分 ----------
     衣合主题 ×8（封顶24） + 景合主题 ×4（封顶12） + 衣景呼应 ×3（封顶9） + 佩饰合主题 ×2（封顶6） + 隐藏 +2 */
  function score() {
    var t = theme();
    var look = curLook();
    var scene = curScene();
    var acc = curAcc();
    var s = 52;
    var i, j, w, mi;

    mi = 0;
    for (i = 0; i < look.tags.length; i++) {
      w = t.weights[look.tags[i]] || 0;
      mi += w * 8;
    }
    s += Math.min(mi, 24);

    mi = 0;
    for (i = 0; i < scene.tags.length; i++) {
      w = t.weights[scene.tags[i]] || 0;
      mi += w * 4;
    }
    s += Math.min(mi, 12);

    var echo = 0;
    for (i = 0; i < scene.tags.length; i++) {
      for (j = 0; j < look.tags.length; j++) {
        if (scene.tags[i] === look.tags[j]) { echo += 1; break; }
      }
    }
    s += Math.min(echo * 3, 9);

    if (acc) {
      mi = 0;
      for (i = 0; i < acc.tags.length; i++) {
        w = t.weights[acc.tags[i]] || 0;
        mi += w * 2;
      }
      s += Math.min(mi, 6);
      if (acc.hidden) s += 1;
    }

    if (look.hidden) s += 2;

    if (s > 99) s = 99;
    if (s < 52) s = 52;
    return { score: s, echo: echo };
  }

  function starsOf(v) {
    if (v >= 92) return 5;
    if (v >= 84) return 4;
    if (v >= 74) return 3;
    return 2;
  }

  function commentOf(v) {
    for (var i = 0; i < D.comments.length; i++) {
      if (v >= D.comments[i].min) return D.comments[i].text;
    }
    return D.comments[D.comments.length - 1].text;
  }

  /* ---------- 页面切换 ---------- */
  function show(id) {
    var screens = document.querySelectorAll('.screen');
    for (var i = 0; i < screens.length; i++) screens[i].classList.remove('active');
    var el = $(id);
    if (el) el.classList.add('active');
    global.scrollTo(0, 0);
  }

  /* ---------- 首页 ---------- */
  function renderHome() {
    var wrap = $('themeList');
    wrap.innerHTML = '';
    for (var i = 0; i < D.themes.length; i++) {
      var t = D.themes[i];
      var b = document.createElement('button');
      b.className = 'theme-card' + (state.themeId === t.id ? ' on' : '');
      b.setAttribute('type', 'button');
      b.setAttribute('data-theme', t.id);
      b.innerHTML =
        '<span class="theme-name">' + t.name + '</span>' +
        '<span class="theme-sub">' + t.sub + '</span>';
      b.addEventListener('click', function (e) {
        state.themeId = e.currentTarget.getAttribute('data-theme');
        renderHome();
      });
      wrap.appendChild(b);
    }
    $('themeTip').textContent = theme().tip;
    $('unlockLine').textContent = state.unlocked
      ? '全部衣饰已开放 · 三十七套衣裳自由搭配'
      : '免费定妆剩 ' + Math.max(0, D.freeTries - state.tries) + ' 次';
    var fb = $('homeFollowBtn');
    if (fb) {
      fb.style.display = 'none';
    }
  }

  /* ---------- 试衣间 ---------- */
  var SLOTS = [
    { key: 'look', list: 'looks', label: '衣橱' },
    { key: 'scene', list: 'scenes', label: '场景' },
    { key: 'acc', list: 'accs', label: '佩饰' }
  ];
  var activeSlot = 'look';

  function renderTabs() {
    var wrap = $('slotTabs');
    wrap.innerHTML = '';
    for (var i = 0; i < SLOTS.length; i++) {
      var s = SLOTS[i];
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tab' + (activeSlot === s.key ? ' on' : '');
      b.textContent = s.label;
      b.setAttribute('data-slot', s.key);
      b.addEventListener('click', function (e) {
        activeSlot = e.currentTarget.getAttribute('data-slot');
        renderTabs();
        renderStrip();
      });
      wrap.appendChild(b);
    }
  }

  function chipImgFor(cfg, item) {
    var img = document.createElement('img');
    img.alt = item.name;
    if (cfg.key === 'look') img.src = ART.flatSrc(item.id);
    else if (cfg.key === 'acc') img.src = ART.accSrc(item.id);
    else img.src = ART.sceneSrc(item.id);
    return img;
  }

  function renderStrip() {
    var wrap = $('strip');
    wrap.innerHTML = '';
    var cfg = null;
    for (var i = 0; i < SLOTS.length; i++) if (SLOTS[i].key === activeSlot) cfg = SLOTS[i];
    if (!cfg) return;
    var list = D[cfg.list];
    for (var j = 0; j < list.length; j++) {
      (function (item) {
        var locked = !!item.hidden && !state.unlocked;
        var selected = state[cfg.key] === item.id;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip' + (selected ? ' on' : '') + (locked ? ' locked' : '');
        b.appendChild(chipImgFor(cfg, item));
        var cap = document.createElement('span');
        cap.className = 'chip-cap';
        cap.textContent = locked ? '🔒 ' + item.name : item.name;
        b.appendChild(cap);
        b.addEventListener('click', function () {
          if (locked) {
            openUnlock('这件「' + item.name + '」要关注后才解锁');
            return;
          }
          state[cfg.key] = item.id;
          paintStage();
          renderStrip();
          updateMeta();
        });
        wrap.appendChild(b);
      })(list[j]);
    }
  }

  function updateMeta() {
    var l = curLook();
    var s = curScene();
    var a = curAcc();
    var names = (l ? l.name : '') + ' · ' + (s ? s.name : '') + (a ? ' · ' + a.name : '');
    $('metaLine').textContent = names;
    $('fitDesc').textContent = l ? (l.era + ' · ' + l.desc + (s ? ' · ' + s.desc : '') + (a ? ' · ' + a.desc : '')) : '';
  }

  function renderDress() {
    var t = theme();
    $('dressTheme').textContent = t.name;
    $('dressThemeSub').textContent = t.sub;
    $('tryLine').textContent = state.unlocked ? '已解锁全部' : ('免费剩 ' + Math.max(0, D.freeTries - state.tries) + ' 次');
    renderTabs();
    renderStrip();
    paintStage();
    updateMeta();
  }

  /* ---------- 关注解锁 ---------- */
  function openUnlock(msg) {
    $('unlockMsg').textContent = msg || '关注作者后，解锁衣橱深处的七件衣裳';
    $('unlockModal').classList.add('show');
  }

  function closeUnlock() { $('unlockModal').classList.remove('show'); }

  function doFollow() {
    var btn = $('unlockFollowBtn');
    if (btn.disabled) return;
    btn.disabled = true;
    btn.textContent = '正在唤起…';
    XHS.follow().then(function (r) {
      if (r.follow_status === 1 || r.follow_status === 2) {
        state.followed = true;
        state.unlocked = true;
        persist();
        closeUnlock();
        toast('已关注，隐藏衣饰已解锁');
        renderHome();
        renderDress();
        if ($('s-result') && $('s-result').classList.contains('active')) renderResultExtras();
      } else {
        toast('没有完成关注，稍后再试');
      }
    }).catch(function (err) {
      if (err && err.errCode === 20002) toast('你关掉了关注确认框');
      else if (err && err.errCode === 15404) toast('今天的关注引导次数用完了，明天再来');
      else if (err && err.errCode === 10003) toast('确认框还开着，先完成它');
      else if (err && err.errCode === -1) toast('当前环境不支持关注接口');
      else toast('关注失败：' + ((err && err.errMsg) || '未知错误'));
    }).then(function () {
      btn.disabled = false;
      btn.textContent = '关注并解锁';
    });
  }

  /* ---------- 定妆 ---------- */
  function startDress() {
    show('s-dress');
    renderDress();
  }

  function doRandom() {
    var pick = function (list) {
      var pool = list.filter(function (x) { return !x.hidden || state.unlocked; });
      return pool[Math.floor(Math.random() * pool.length)].id;
    };
    state.look = pick(D.looks);
    state.scene = pick(D.scenes);
    state.acc = pick(D.accs);
    paintStage();
    renderStrip();
    updateMeta();
  }

  function settle() {
    if (!state.unlocked && state.tries >= D.freeTries) {
      openUnlock('免费定妆次数用完了。关注作者，继续玩下去，并解锁隐藏衣饰');
      return;
    }
    var sc = score();
    state.tries += 1;
    state.round += 1;
    state.lastResult = {
      score: sc.score,
      stars: starsOf(sc.score),
      comment: commentOf(sc.score),
      round: state.round
    };
    persist();
    showResult();
  }

  function showResult() {
    var r = state.lastResult;
    if (!r) return;
    show('s-result');
    var names = curLook().name + ' / ' + curScene().name + (curAcc() ? ' / ' + curAcc().name : '');
    r.itemNames = names;
    $('resTheme').textContent = theme().name;
    $('resScore').textContent = r.score;
    $('resComment').textContent = r.comment;
    $('resNames').textContent = names;
    var starWrap = $('resStars');
    starWrap.innerHTML = '';
    for (var i = 0; i < 5; i++) {
      var s = document.createElement('span');
      s.className = 'star' + (i < r.stars ? ' on' : '');
      s.textContent = '★';
      starWrap.appendChild(s);
    }
    $('cardLoading').style.display = 'block';
    $('cardImg').style.display = 'none';
    CARD.render(state, theme(), r).then(function (canvas) {
      state.lastCanvas = canvas;
      var img = $('cardImg');
      img.src = canvas.toDataURL('image/png');
      img.style.display = 'block';
      $('cardLoading').style.display = 'none';
      $('saveBtn').disabled = false;
    }).catch(function (e) {
      $('cardLoading').textContent = '卡面生成失败';
      console.log(e);
    });
    renderResultExtras();
  }

  function renderResultExtras() {
    var rewardBtn = $('rewardBtn');
    if (rewardBtn) rewardBtn.style.display = 'none';
    var next = $('nextBtn');
    if (next) next.textContent = '再搭一身';
  }

  /* ---------- 导出动作 ---------- */
  function saveCard() {
    if (!state.lastCanvas) return;
    var btn = $('saveBtn');
    btn.disabled = true;
    try {
      var a = document.createElement('a');
      a.download = '云裳记-' + theme().name + '-' + (state.lastResult ? state.lastResult.score : '') + '分.png';
      a.href = state.lastCanvas.toDataURL('image/png');
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast('定妆照已保存，也可长按卡片保存');
    } catch (e) {
      toast('保存失败，请长按定妆照保存');
    }
    btn.disabled = false;
  }

  function postNote() {
    if (!state.lastCanvas) return;
    var dataUrl = state.lastCanvas.toDataURL('image/png');
    var r = state.lastResult;
    var title = '云裳记 · ' + theme().name + '｜' + r.score + '分';
    var body = r.comment + '\n\n' + r.itemNames + '\n\n#云裳记 #换装 #国风穿搭 #小工具';
    toast('正在准备图片…');
    XHS.postNote({
      title: title,
      content: body,
      pageType: 'photo_publish',
      mediaInfo: { image_resources: [{ url: dataUrl }] }
    }).then(function () {
      toast(XHS.dev ? '开发预览：容器内会打开笔记发布页' : '已打开发布页');
    }).catch(function (e) {
      toast('发布失败：' + ((e && e.errMsg) || '当前版本不支持'));
    });
  }

  function shareCard() {
    XHS.share({ type: 'card' })
      .then(function () {
        toast(XHS.dev ? '开发预览：容器内会拉起分享面板' : '已拉起分享');
      })
      .catch(function (e) {
        toast('分享不可用：' + ((e && e.errMsg) || ''));
      });
  }

  function reward() {
    var btn = $('rewardBtn');
    btn.disabled = true;
    XHS.reward().then(function () {
      toast('多谢这一盏茶');
    }).catch(function (e) {
      if (e && e.errCode === 20002) toast('没关系，下次再请');
      else toast('赞赏暂不可用');
    }).then(function () {
      btn.disabled = false;
    });
  }

  /* ---------- 持久化 ---------- */
  function persist() {
    XHS.set('ys_state', {
      themeId: state.themeId,
      tries: state.tries,
      round: state.round,
      unlocked: state.unlocked,
      followed: state.followed,
      look: state.look,
      scene: state.scene,
      acc: state.acc
    });
  }

  function hydrate() {
    return XHS.get('ys_state').then(function (s) {
      if (!s) return;
      if (s.themeId) state.themeId = s.themeId;
      if (s.look && D.byId(D.looks, s.look)) state.look = s.look;
      if (s.scene && D.byId(D.scenes, s.scene)) state.scene = s.scene;
      if (s.acc && D.byId(D.accs, s.acc)) state.acc = s.acc;
      state.tries = s.tries || 0;
      state.round = s.round || 0;
      state.unlocked = !!s.unlocked;
      state.followed = !!s.followed;
    });
  }

  /* ---------- 启动 ---------- */
  function bind() {
    $('startBtn').addEventListener('click', startDress);
    $('backBtn').addEventListener('click', function () { show('s-home'); renderHome(); });
    $('randomBtn').addEventListener('click', doRandom);
    $('settleBtn').addEventListener('click', settle);
    $('unlockFollowBtn').addEventListener('click', doFollow);
    $('unlockCloseBtn').addEventListener('click', closeUnlock);
    $('homeFollowBtn').addEventListener('click', function () {
      if (state.followed) return;
      openUnlock('关注作者，解锁隐藏衣饰，也让这个小工具继续做下去');
    });
    $('saveBtn').addEventListener('click', saveCard);
    $('noteBtn').addEventListener('click', postNote);
    $('shareBtn').addEventListener('click', shareCard);
    $('rewardBtn').addEventListener('click', reward);
    $('nextBtn').addEventListener('click', startDress);
    $('homeBtn').addEventListener('click', function () { show('s-home'); renderHome(); });
    $('unlockModal').addEventListener('click', function (e) {
      if (e.target === $('unlockModal')) closeUnlock();
    });
  }

  function boot() {
    bind();
    XHS.init().then(function () {
      return XHS.followStatus();
    }).then(function (st) {
      if (st === 1 || st === 2) {
        state.followed = true;
        state.unlocked = true;
      }
      return hydrate();
    }).then(function () {
      state.unlocked = true;
      state.followed = true;
      renderHome();
      show('s-home');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
