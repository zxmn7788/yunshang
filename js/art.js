/* 云裳记 · 图像层（整套立绘 + 场景图，替代旧版矢量人像） */
(function (global) {
  'use strict';

  var D = global.D;

  function sceneSrc(id) { return D.asset('scenes', id); }
  function lookSrc(id) { return D.asset('looks', id); }
  function flatSrc(id) { return D.asset('flats', id); }

  function accSrc(id) { return D.asset('accs', id); }

  function loadImg(src) {
    return new Promise(function (resolve, reject) {
      var im = new Image();
      im.onload = function () { resolve(im); };
      im.onerror = function () { reject(new Error('load fail: ' + src)); };
      im.src = src;
    });
  }

  /* 试衣间舞台：场景在下、立绘在上，佩饰角标钉在画面右下角 */
  function renderStage(state) {
    var look = D.byId(D.looks, state.look);
    var scene = D.byId(D.scenes, state.scene);
    var acc = D.byId(D.accs, state.acc);
    var h = '<div class="stage-box">';
    if (scene) h += '<img class="stage-scene" src="' + sceneSrc(scene.id) + '" alt="' + esc(scene.name) + '">';
    if (look) h += '<img class="stage-look" src="' + lookSrc(look.id) + '" alt="' + esc(look.name) + '">';
    if (acc) {
      h += '<div class="stage-acc" title="' + esc(acc.name) + '">' +
        '<img src="' + accSrc(acc.id) + '" alt="' + esc(acc.name) + '"></div>';
    }
    h += '</div>';
    return h;
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  }

  global.ART = {
    sceneSrc: sceneSrc,
    lookSrc: lookSrc,
    flatSrc: flatSrc,
    accSrc: accSrc,
    loadImg: loadImg,
    renderStage: renderStage
  };
})(window);
