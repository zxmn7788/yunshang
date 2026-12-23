/* 云裳记 · 出卡（900×1200 PNG，场景+立绘合成装裱） */
(function (global) {
  'use strict';

  var D = global.D;
  var ART = global.ART;

  var W = 900;
  var H = 1200;

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCover(ctx, img, x, y, w, h) {
    var ir = img.width / img.height;
    var r = w / h;
    var dw, dh;
    if (ir > r) { dh = h; dw = h * ir; }
    else { dw = w; dh = w / ir; }
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }

  function starRow(ctx, n, x, y) {
    ctx.save();
    ctx.font = '28px sans-serif';
    ctx.fillStyle = '#c9a24a';
    for (var i = 0; i < 5; i++) {
      ctx.fillText(i < n ? '★' : '☆', x + i * 36, y);
    }
    ctx.restore();
  }

  function render(state, theme, r) {
    var look = D.byId(D.looks, state.look);
    var scene = D.byId(D.scenes, state.scene);
    var acc = D.byId(D.accs, state.acc);
    if (!look || !scene) return Promise.reject(new Error('no look/scene'));

    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');

    return ART.loadImg(ART.sceneSrc(scene.id)).then(function (sceneImg) {
      return ART.loadImg(ART.lookSrc(look.id)).then(function (lookImg) {
        var accLoad = acc
          ? ART.loadImg(ART.accSrc(acc.id)).then(function (a) { return a; }, function () { return null; })
          : Promise.resolve(null);
        return accLoad.then(function (accImg) {
          return { lookImg: lookImg, accImg: accImg };
        });
      }).then(function (imgs) {
        var lookImg = imgs.lookImg;
        var accImg = imgs.accImg;
        /* 底纸 */
        ctx.fillStyle = '#f4ead6';
        ctx.fillRect(0, 0, W, H);

        /* 主画面：600×800 居中，上下留白装裱 */
        var imgX = 150;
        var imgY = 130;
        var imgW = 600;
        var imgH = 800;
        ctx.save();
        roundRect(ctx, imgX - 6, imgY - 6, imgW + 12, imgH + 12, 14);
        ctx.fillStyle = '#fbf5e8';
        ctx.fill();
        ctx.restore();

        ctx.save();
        roundRect(ctx, imgX, imgY, imgW, imgH, 8);
        ctx.clip();
        drawCover(ctx, sceneImg, imgX, imgY, imgW, imgH);
        drawCover(ctx, lookImg, imgX, imgY, imgW, imgH);
        ctx.restore();

        ctx.save();
        roundRect(ctx, imgX, imgY, imgW, imgH, 8);
        ctx.strokeStyle = 'rgba(60,44,28,0.55)';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();

        /* 佩饰印：装裱右下角 */
        if (accImg) {
          var as = 128;
          var ax = imgX + imgW - as - 18;
          var ay = imgY + imgH - as - 18;
          ctx.save();
          roundRect(ctx, ax - 8, ay - 8, as + 16, as + 16, 12);
          ctx.fillStyle = 'rgba(244,234,214,0.92)';
          ctx.fill();
          ctx.restore();
          ctx.save();
          roundRect(ctx, ax, ay, as, as, 8);
          ctx.clip();
          ctx.drawImage(accImg, ax, ay, as, as);
          ctx.restore();
          ctx.save();
          roundRect(ctx, ax, ay, as, as, 8);
          ctx.strokeStyle = 'rgba(60,44,28,0.5)';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.restore();
        }

        /* 顶部题字 */
        ctx.fillStyle = '#3b2f22';
        ctx.font = 'bold 44px serif';
        ctx.textAlign = 'center';
        ctx.fillText('云 裳 记', W / 2, 88);
        ctx.font = '22px serif';
        ctx.fillStyle = '#8a7355';
        ctx.fillText(theme.name + ' · ' + theme.sub, W / 2, 118);

        /* 分数区 */
        var sy = imgY + imgH + 92;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#3b2f22';
        ctx.font = 'bold 72px serif';
        ctx.fillText(String(r.score), imgX, sy);
        ctx.font = '26px serif';
        ctx.fillStyle = '#8a7355';
        ctx.fillText('分', imgX + ctx.measureText(String(r.score)).width + 84, sy);
        starRow(ctx, r.stars, W / 2 - 90, sy - 6);

        ctx.font = '28px serif';
        ctx.fillStyle = '#4a3a28';
        ctx.textAlign = 'center';
        ctx.fillText(r.comment, W / 2, sy + 48);

        ctx.font = '24px serif';
        ctx.fillStyle = '#8a7355';
        ctx.fillText(look.name + ' · ' + scene.name + (acc ? ' · ' + acc.name : ''), W / 2, sy + 92);

        /* 页脚 */
        ctx.font = '20px serif';
        ctx.fillStyle = '#a08c6e';
        ctx.textAlign = 'left';
        ctx.fillText('小红书小工具 · 云裳记', imgX, H - 46);
        ctx.textAlign = 'right';
        ctx.fillText('第 ' + r.round + ' 次定妆', W - imgX, H - 46);

        return canvas;
      });
    });
  }

  global.CARD = { render: render, W: W, H: H };
})(window);
