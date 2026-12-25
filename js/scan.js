// Сканирование товара в админке: камера телефона и фото на белом фоне.
// Фон убирает нейросеть прямо в браузере (vendor/scan), наружу для этого ничего не отправляется.
(function () {
  "use strict";

  var DIR = "vendor/scan/";
  var N = 320;          // сторона картинки на входе модели
  var OUT = 800;        // сторона готового фото
  var FILL = 0.86;      // какую часть квадрата занимает товар
  var MEAN = [0.485, 0.456, 0.406], STD = [0.229, 0.224, 0.225];
  var session = null;

  function canvas(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }

  function loadImage(src) {
    return new Promise(function (ok, fail) {
      var im = new Image();
      im.onload = function () { ok(im); };
      im.onerror = function () { fail(new Error("image")); };
      im.src = src;
    });
  }

  function loadScript(src) {
    return new Promise(function (ok, fail) {
      var s = document.createElement("script");
      s.src = src; s.onload = ok;
      s.onerror = function () { s.remove(); fail(new Error("script")); };
      document.head.appendChild(s);
    });
  }

  // Модель (~20 МБ вместе с движком) загружаем один раз, при первом сканировании.
  function preload() {
    if (!session) {
      session = (window.ort ? Promise.resolve() : loadScript(DIR + "ort.wasm.min.js")).then(function () {
        window.ort.env.wasm.numThreads = 1;
        window.ort.env.wasm.wasmPaths = new URL(DIR, document.baseURI).href;
        return window.ort.InferenceSession.create(DIR + "u2netp.onnx", { executionProviders: ["wasm"] });
      });
      session.catch(function () { session = null; }); // сеть пропала — в следующий раз попробуем снова
    }
    return session;
  }

  function predict(s, im) {
    var c = canvas(N, N), g = c.getContext("2d");
    g.imageSmoothingQuality = "high";
    g.drawImage(im, 0, 0, N, N);
    var px = g.getImageData(0, 0, N, N).data, n = N * N, x = new Float32Array(3 * n);
    for (var i = 0; i < n; i++)
      for (var k = 0; k < 3; k++) x[k * n + i] = (px[i * 4 + k] / 255 - MEAN[k]) / STD[k];
    var feeds = {};
    feeds[s.inputNames[0]] = new window.ort.Tensor("float32", x, [1, 3, N, N]);
    return s.run(feeds).then(function (r) { return r[s.outputNames[0]].data; });
  }

  // Обход области от заданных точек; возвращает число пройденных точек.
  function flood(starts, inside, label, id) {
    var stack = starts.filter(function (i) { return !label[i] && inside(i); }), count = 0;
    stack.forEach(function (i) { label[i] = id; });
    while (stack.length) {
      var i = stack.pop(), x = i % N; count++;
      [x > 0 ? i - 1 : -1, x < N - 1 ? i + 1 : -1, i - N, i + N].forEach(function (j) {
        if (j >= 0 && j < N * N && !label[j] && inside(j)) { label[j] = id; stack.push(j); }
      });
    }
    return count;
  }

  // Чистим маску: оставляем самый крупный предмет и закрашиваем «дыры» внутри упаковки.
  // null — товар уверенно выделить не получилось.
  function clean(raw) {
    var n = N * N, i, min = Infinity, max = -Infinity, m = new Float32Array(n);
    for (i = 0; i < n; i++) { if (raw[i] < min) min = raw[i]; if (raw[i] > max) max = raw[i]; }
    for (i = 0; i < n; i++) m[i] = (raw[i] - min) / (max - min || 1);

    var on = function (j) { return m[j] > 0.5; };
    var label = new Int32Array(n), id = 0, best = 0, bestSize = 0;
    for (i = 0; i < n; i++) if (!label[i] && on(i)) {
      var size = flood([i], on, label, ++id);
      if (size > bestSize) { bestSize = size; best = id; }
    }
    if (bestSize < n * 0.02) return null;

    var out = new Int32Array(n), border = [];
    for (i = 0; i < N; i++) border.push(i, n - N + i, i * N, i * N + N - 1);
    flood(border, function (j) { return label[j] !== best; }, out, 1);

    var area = 0, x0 = N, y0 = N, x1 = -1, y1 = -1, edge = 0;
    for (i = 0; i < n; i++) if (!out[i]) {
      var x = i % N, y = (i / N) | 0;
      area++;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (!x || !y || x === N - 1 || y === N - 1) edge++;
    }
    var box = (x1 - x0 + 1) * (y1 - y0 + 1);

    // Край делаем мягким, но узким: иначе вокруг товара остаётся серый ореол.
    var alpha = new Uint8ClampedArray(n);
    for (i = 0; i < n; i++) {
      if (!out[i]) { alpha[i] = Math.max(255 * Math.min(1, (m[i] - 0.35) / 0.4), label[i] === best ? 0 : 255); continue; }
      var a = i % N, near = (a && !out[i - 1]) || (a < N - 1 && !out[i + 1]) || (i >= N && !out[i - N]) || (i < n - N && !out[i + N]);
      alpha[i] = near ? 255 * Math.max(0, Math.min(1, (m[i] - 0.35) / 0.4)) : 0;
    }
    return { alpha: alpha, x: x0 / N, y: y0 / N, w: (x1 - x0 + 1) / N, h: (y1 - y0 + 1) / N,
      area: area / n, solid: area / box, edge: edge / (4 * N) };
  }

  // Рваное пятно вместо упаковки или товар, обрезанный краями кадра, лучше переснять.
  function doubtful(k) { return k.area < 0.1 || k.solid < 0.6 || k.edge > 0.25; }

  // src → { data: JPEG на белом фоне, ok: уверены ли в результате }; ошибка, если товар не найден.
  function cutout(src) {
    return Promise.all([preload(), loadImage(src)]).then(function (r) {
      var im = r[1], W = im.naturalWidth, H = im.naturalHeight;
      return predict(r[0], im).then(function (raw) {
        var k = clean(raw);
        if (!k) throw new Error("no object");
        var mc = canvas(N, N), mg = mc.getContext("2d"), md = mg.createImageData(N, N);
        for (var i = 0; i < N * N; i++) md.data[i * 4 + 3] = k.alpha[i];
        mg.putImageData(md, 0, 0);
        var fc = canvas(W, H), fg = fc.getContext("2d");
        fg.imageSmoothingQuality = "high";
        fg.drawImage(mc, 0, 0, W, H);
        fg.globalCompositeOperation = "source-in";
        fg.drawImage(im, 0, 0, W, H);

        var sw = k.w * W, sh = k.h * H, z = OUT * FILL / Math.max(sw, sh);
        var c = canvas(OUT, OUT), g = c.getContext("2d");
        g.fillStyle = "#fff"; g.fillRect(0, 0, OUT, OUT);
        g.imageSmoothingQuality = "high";
        g.drawImage(fc, (OUT - sw * z) / 2 - k.x * W * z, (OUT - sh * z) / 2 - k.y * H * z, W * z, H * z);
        return { data: c.toDataURL("image/jpeg", 0.88), ok: !doubtful(k) };
      });
    });
  }

  // Центральный квадрат кадра, не больше 1200 точек.
  function square(source, W, H) {
    var s = Math.min(W, H), o = Math.min(1200, s), c = canvas(o, o), g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, o, o);
    g.imageSmoothingQuality = "high";
    g.drawImage(source, (W - s) / 2, (H - s) / 2, s, s, 0, 0, o, o);
    return c.toDataURL("image/jpeg", 0.9);
  }

  // Фото из галереи берём целиком, только уменьшаем: модели нужны естественные края кадра.
  function fromFile(file) {
    var url = URL.createObjectURL(file);
    return loadImage(url).then(function (im) {
      var W = im.naturalWidth, H = im.naturalHeight, z = Math.min(1, 1200 / Math.max(W, H));
      var c = canvas(Math.round(W * z), Math.round(H * z)), g = c.getContext("2d");
      g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
      g.imageSmoothingQuality = "high";
      g.drawImage(im, 0, 0, c.width, c.height);
      return c.toDataURL("image/jpeg", 0.9);
    }).finally(function () { URL.revokeObjectURL(url); });
  }

  // Экран камеры. Возвращает снимок (data URL) или null, если закрыли.
  function camera() {
    var box = document.getElementById("scan"), video = document.getElementById("scan-video");
    var shot = document.getElementById("scan-shot"), note = document.getElementById("scan-note");
    var file = document.getElementById("scan-file"), close = document.getElementById("scan-close");
    var HINT = "Положите товар на ровный фон, лицевой стороной к камере. Он должен целиком попасть в рамку.";
    return new Promise(function (ok, fail) {
      var stream = null, done = false;
      function stop() { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); }
      function finish(data, err) {
        if (done) return;
        done = true; stop(); video.srcObject = null; box.hidden = true;
        document.removeEventListener("keydown", onKey);
        if (err) fail(err); else ok(data);
      }
      function onKey(ev) { if (ev.key === "Escape") finish(null); }
      note.textContent = HINT; shot.disabled = true; file.value = ""; box.hidden = false;
      document.addEventListener("keydown", onKey);
      close.onclick = function () { finish(null); };
      shot.onclick = function () { finish(square(video, video.videoWidth, video.videoHeight)); };
      file.onchange = function () {
        if (file.files[0]) fromFile(file.files[0]).then(finish, function (e) { finish(null, e); });
      };
      video.onloadeddata = function () { shot.disabled = false; };
      var media = navigator.mediaDevices && navigator.mediaDevices.getUserMedia
        ? navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1440 } } })
        : Promise.reject(new Error("no camera"));
      media.then(function (s) {
        stream = s;
        if (done) { stop(); return; }
        video.srcObject = s;
        return video.play();
      }).catch(function () {
        if (!done) note.textContent = "Камера недоступна. Разрешите доступ к камере в настройках браузера или нажмите «Из галереи».";
      });
    });
  }

  window.Scan = { camera: camera, cutout: cutout, preload: preload };
})();
