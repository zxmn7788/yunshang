/* 云裳记 · 平台能力封装
 * 生产环境只走 window.xhs.miniTool；纯浏览器（无容器）仅作开发预览，走 dev shim。
 */
(function (global) {
  'use strict';

  var XHS = {
    dev: false,
    version: 0,
    platform: 'browser',
    inited: false
  };

  function mt() {
    return (global.xhs && global.xhs.miniTool) ? global.xhs.miniTool : null;
  }

  function has(name) {
    var m = mt();
    return !!(m && typeof m[name] === 'function');
  }

  /* 9.53.3 -> 9533 */
  function parseVer(s) {
    if (!s) return 0;
    var p = String(s).split('.');
    var a = parseInt(p[0], 10) || 0;
    var b = parseInt(p[1], 10) || 0;
    var c = parseInt(p[2], 10) || 0;
    return a * 1000 + b * 10 + (c > 9 ? 9 : c);
  }

  function call(name, opts) {
    var m = mt();
    if (!m || typeof m[name] !== 'function') {
      return Promise.reject({ errCode: -1, errMsg: name + ':unavailable' });
    }
    return new Promise(function (resolve, reject) {
      var done = false;
      var o = opts || {};
      o.success = function (res) { if (!done) { done = true; resolve(res || {}); } };
      o.fail = function (err) { if (!done) { done = true; reject(err || { errMsg: name + ':fail' }); } };
      try {
        m[name](o);
      } catch (e) {
        if (!done) { done = true; reject({ errCode: -2, errMsg: name + ':throw ' + (e && e.message) }); }
      }
    });
  }

  XHS.init = function () {
    if (!mt()) {
      XHS.dev = true;
      XHS.platform = 'browser';
      XHS.inited = true;
      return Promise.resolve(XHS);
    }
    XHS.platform = 'xhs';
    return call('getLaunchOptions').then(function (res) {
      var env = res && res.miniToolEnv ? res.miniToolEnv : (res || {});
      var v = env.buildVersion || env.version || '';
      XHS.version = parseVer(v);
      XHS.rawVersion = v;
      XHS.inited = true;
      return XHS;
    }).catch(function () {
      XHS.inited = true;
      return XHS;
    });
  };

  XHS.supports = function (feature) {
    if (XHS.dev) return true; // 浏览器预览：全部以 shim 跑通流程
    if (feature === 'follow') return has('followAuthor') && has('getFollowStatus') && XHS.version >= 9510;
    if (feature === 'reward') return has('rewardAuthor') && has('setCloseRetentionEnabled') && XHS.version >= 9533;
    if (feature === 'share') return has('share') && XHS.version >= 9530;
    if (feature === 'postNote') return has('postNote');
    if (feature === 'saveImage') return has('saveImageToPhotosAlbum') && has('writeTempFile');
    return false;
  };

  XHS.followStatus = function () {
    if (XHS.dev) return Promise.resolve(XHS._devFollowed ? 1 : 0);
    if (!has('getFollowStatus')) return Promise.resolve(-1);
    return call('getFollowStatus').then(function (r) {
      var s = typeof r.follow_status === 'number' ? r.follow_status : -1;
      return s;
    }).catch(function () { return -1; });
  };

  XHS.follow = function () {
    if (XHS.dev) {
      XHS._devFollowed = true;
      return Promise.resolve({ follow_status: 1, simulated: true });
    }
    if (!has('followAuthor')) return Promise.reject({ errCode: -1, errMsg: 'followAuthor:unavailable' });
    return call('followAuthor').then(function (r) {
      var s = typeof r.follow_status === 'number' ? r.follow_status : -1;
      return { follow_status: s };
    });
  };

  XHS.saveImage = function (dataUrl) {
    if (XHS.dev) return Promise.resolve({ dev: true, dataUrl: dataUrl });
    if (!has('writeTempFile') || !has('saveImageToPhotosAlbum')) {
      return Promise.reject({ errCode: -1, errMsg: 'saveImage:unavailable' });
    }
    return call('writeTempFile', { data: dataUrl }).then(function (r) {
      var path = r.filePath || r.tempFilePath || r.path;
      if (!path) throw { errMsg: 'writeTempFile:no path' };
      return call('saveImageToPhotosAlbum', { filePath: path });
    });
  };

  XHS.postNote = function (opts) {
    if (XHS.dev) return Promise.resolve({ dev: true });
    if (!has('postNote')) return Promise.reject({ errCode: -1, errMsg: 'postNote:unavailable' });
    return call('postNote', opts);
  };

  XHS.share = function (opts) {
    if (XHS.dev) return Promise.resolve({ dev: true });
    if (!has('share')) return Promise.reject({ errCode: -1, errMsg: 'share:unavailable' });
    return call('share', opts || {});
  };

  XHS.reward = function () {
    if (XHS.dev) return Promise.resolve({ dev: true, errMsg: 'rewardAuthor:ok(dev)' });
    if (!has('rewardAuthor')) return Promise.reject({ errCode: -1, errMsg: 'rewardAuthor:unavailable' });
    return call('rewardAuthor');
  };

  XHS.setRetention = function (enabled) {
    if (XHS.dev) return Promise.resolve({ dev: true });
    if (!has('setCloseRetentionEnabled')) return Promise.reject({ errCode: -1, errMsg: 'setCloseRetentionEnabled:unavailable' });
    return call('setCloseRetentionEnabled', { enabled: !!enabled });
  };

  /* 存储：容器统一走容器 Storage（§3.7：data 为 JSON 字符串，读写配对解析）；
   * 容器内方法缺失时不做浏览器存储回退（§2.4）；纯浏览器开发预览才走 localStorage */
  XHS.get = function (key) {
    if (XHS.dev) {
      try {
        var raw = global.localStorage.getItem(key);
        return Promise.resolve(raw ? JSON.parse(raw) : null);
      } catch (e) { return Promise.resolve(null); }
    }
    if (!has('getStorage')) return Promise.resolve(null);
    return call('getStorage', { key: key }).then(function (r) {
      if (!r || r.data === undefined || r.data === null) return null;
      try {
        return typeof r.data === 'string' ? JSON.parse(r.data) : r.data;
      } catch (e) { return null; }
    }).catch(function () { return null; });
  };

  XHS.set = function (key, value) {
    if (XHS.dev) {
      try { global.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
      return Promise.resolve(null);
    }
    if (!has('setStorage')) return Promise.resolve(null);
    return call('setStorage', { key: key, data: JSON.stringify(value) }).catch(function () { return null; });
  };

  global.XHS = XHS;
})(window);
