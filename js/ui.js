/* ========================================
   演出・UI描画モジュール (js/ui.js)
======================================== */
var SAKURA_PETAL_COUNT = 28;

function calculateGridDimensions(stampCount) {
  var safeCount = stampCount > 0 ? stampCount : 1;
  var root = Math.sqrt(safeCount);
  var gridSize = Math.ceil(root); // 平方根が整数ならその数、小数なら次の整数
  return {
    rows: gridSize,
    cols: gridSize
  };
}

function computeStampLayoutMetrics(rows, cols) {
  var viewportW = window.innerWidth || document.documentElement.clientWidth || 360;
  var viewportH = window.innerHeight || document.documentElement.clientHeight || 640;

  // コンテナ横幅（最大480px、左右余白考慮）
  var containerInnerW = (viewportW > 480 ? 480 : viewportW) - 48;
  if (containerInnerW < 220) containerInnerW = 220;

  // 1画面に収めるための利用可能スタンプエリア高さ（ヘッダー・ボタン・余白を差し引く）
  var availableAreaH = viewportH - 255;
  if (availableAreaH < 180) availableAreaH = 180;

  var gapPx = cols >= 4 ? 4 : (cols === 3 ? 6 : 8);
  var cellWByWidth = Math.floor((containerInnerW - gapPx * (cols - 1)) / cols);
  var cellHByHeight = Math.floor((availableAreaH - gapPx * (rows - 1)) / rows);

  // 正方形セルサイズ（幅基準と高さ基準の小さい方に合わせて1画面に収める）
  var slotSize = cellWByWidth < cellHByHeight ? cellWByWidth : cellHByHeight;
  if (slotSize < 52) slotSize = 52;
  if (slotSize > 165) slotSize = 165;

  var badgeSize = Math.floor(slotSize * 0.72);
  if (badgeSize < 38) badgeSize = 38;

  var mainFontSize = Math.floor(badgeSize * 0.23);
  if (mainFontSize < 11) mainFontSize = 11;
  if (mainFontSize > 22) mainFontSize = 22;

  var tagFontSize = Math.floor(badgeSize * 0.105);
  if (tagFontSize < 7) tagFontSize = 7;
  if (tagFontSize > 10) tagFontSize = 10;

  var statusFontSize = Math.floor(slotSize * 0.115);
  if (statusFontSize < 9) statusFontSize = 9;
  if (statusFontSize > 12) statusFontSize = 12;

  return {
    slotSize: slotSize,
    badgeSize: badgeSize,
    mainFontSize: mainFontSize,
    tagFontSize: tagFontSize,
    statusFontSize: statusFontSize,
    gapPx: gapPx
  };
}

function renderEventHeader(stampConfig) {
  var metaEl = document.getElementById("event-meta");
  var titleEl = document.getElementById("event-title");
  var verEl = document.getElementById("event-version");

  var eventDate = (stampConfig && stampConfig.eventDate) ? String(stampConfig.eventDate) : "";
  var eventName = (stampConfig && stampConfig.eventName) ? String(stampConfig.eventName) : "デジタルスタンプラリー";
  var version = (stampConfig && stampConfig.version) ? String(stampConfig.version) : "1.0.0";

  if (metaEl) {
    metaEl.innerHTML = eventDate ? ("開催日：" + eventDate) : "STAMP RALLY";
  }
  if (titleEl) {
    titleEl.innerHTML = eventName;
  }
  if (verEl) {
    verEl.innerHTML = "ver." + version;
  }
  if (eventName) {
    document.title = eventName + "（ver." + version + "）";
  }
}

function spawnSakuraPetals() {
  var layer = document.getElementById("sakura-layer");
  if (!layer) return;

  for (var i = 0; i < SAKURA_PETAL_COUNT; i++) {
    (function(index) {
      setTimeout(function() {
        var petal = document.createElement("div");
        petal.className = "sakura-petal";

        var leftPercent = Math.random() * 96;
        var durationSec = 2.4 + Math.random() * 2.0;
        var scale = 0.65 + Math.random() * 0.65;

        petal.style.left = leftPercent + "%";
        petal.style.width = Math.round(14 * scale) + "px";
        petal.style.height = Math.round(10 * scale) + "px";
        petal.style.webkitAnimationDuration = durationSec + "s";
        petal.style.animationDuration = durationSec + "s";

        layer.appendChild(petal);

        setTimeout(function() {
          if (petal && petal.parentNode) {
            petal.parentNode.removeChild(petal);
          }
        }, (durationSec + 0.3) * 1000);
      }, index * 55);
    })(i);
  }
}

function showNotice(message, type) {
  var box = document.getElementById("notice-box");
  if (!box) return;
  box.innerHTML = message;
  box.className = "notice-box " + type;
  box.style.display = "block";
}

function renderStamps(scopeId, stampConfig, collectedIds, animateId) {
  var area = document.getElementById("stamp-area");
  if (area) {
    area.style.display = "block";
  }

  var grid = document.getElementById("stamp-grid");
  if (!grid) return;

  var stampList = stampConfig.stamps || [];
  var configuredCount = typeof stampConfig.stampCount === "number" ? stampConfig.stampCount : stampList.length;
  var maxCount = configuredCount < stampList.length ? configuredCount : stampList.length;

  var dims = calculateGridDimensions(maxCount);
  var metrics = computeStampLayoutMetrics(dims.rows, dims.cols);

  var html = "";
  for (var r = 0; r < dims.rows; r++) {
    var rowStartIdx = r * dims.cols;
    if (rowStartIdx >= maxCount) break;

    var rowEndIdx = rowStartIdx + dims.cols;
    if (rowEndIdx > maxCount) rowEndIdx = maxCount;

    var rowMarginBottom = (r < dims.rows - 1) ? metrics.gapPx : 0;
    html += '<div class="stamp-row" style="margin-bottom:' + rowMarginBottom + 'px;">';

    for (var i = rowStartIdx; i < rowEndIdx; i++) {
      var item = stampList[i];
      var isCollected = collectedIds.indexOf(item.id) !== -1;
      var slotClass = "stamp-slot";

      if (isCollected) {
        slotClass += " collected";
      }
      if (animateId && item.id === animateId) {
        slotClass += " stamp-animate";
      }

      var topTag = isCollected ? "★ よくできました ★" : "STAMP";
      var bottomTag = isCollected ? "PASSED" : "---";
      var colInRow = i - rowStartIdx;
      var rowItemCount = rowEndIdx - rowStartIdx;
      var marginRight = (colInRow < rowItemCount - 1) ? metrics.gapPx : 0;

      html += '<div class="' + slotClass + '" style="width:' + metrics.slotSize + 'px;height:' + metrics.slotSize + 'px;margin-right:' + marginRight + 'px;">';
      html += '  <div class="stamp-slot-inner">';
      html += '    <div class="stamp-badge" style="width:' + metrics.badgeSize + 'px;height:' + metrics.badgeSize + 'px;">';
      html += '      <div class="stamp-badge-inner">';
      html += '        <span class="stamp-top-tag" style="font-size:' + metrics.tagFontSize + 'px;">' + topTag + '</span>';
      html += '        <span class="stamp-main-label" style="font-size:' + metrics.mainFontSize + 'px;">' + item.label + '</span>';
      html += '        <span class="stamp-bottom-tag" style="font-size:' + metrics.tagFontSize + 'px;">' + bottomTag + '</span>';
      html += '      </div>';
      html += '    </div>';
      html += '    <div class="stamp-status-text" style="font-size:' + metrics.statusFontSize + 'px;">' + (isCollected ? '取得済み' : '未取得') + '</div>';
      html += '  </div>';
      html += '</div>';
    }

    html += '</div>';
  }

  grid.innerHTML = html;

  var progressText = document.getElementById("progress-text");
  if (progressText) {
    progressText.innerHTML = collectedIds.length + " / " + maxCount + " 個ゲット！";
  }

  updateExchangeButton(scopeId, collectedIds.length, maxCount);
}

function updateExchangeButton(scopeId, collectedCount, targetCount) {
  var btn = document.getElementById("btn-exchange");
  var badge = document.getElementById("exchanged-badge");
  if (!btn) return;

  if (isExchanged(scopeId)) {
    btn.disabled = true;
    btn.className = "btn btn-disabled";
    btn.innerHTML = "景品交換済み";
    if (badge) badge.style.display = "block";
  } else if (collectedCount >= targetCount) {
    btn.disabled = false;
    btn.className = "btn btn-success";
    btn.innerHTML = "景品と交換";
    if (badge) badge.style.display = "none";
  } else {
    btn.disabled = true;
    btn.className = "btn btn-disabled";
    btn.innerHTML = "景品と交換（あと" + (targetCount - collectedCount) + "個）";
    if (badge) badge.style.display = "none";
  }
}
