/* ========================================
   演出・UI描画モジュール (js/ui.js)
======================================== */
var SAKURA_PETAL_COUNT = 28;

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

  var html = "";
  for (var i = 0; i < maxCount; i++) {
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

    html += '<div class="' + slotClass + '">';
    html += '  <div class="stamp-badge">';
    html += '    <div class="stamp-badge-inner">';
    html += '      <span class="stamp-top-tag">' + topTag + '</span>';
    html += '      <span class="stamp-main-label">' + item.label + '</span>';
    html += '      <span class="stamp-bottom-tag">' + bottomTag + '</span>';
    html += '    </div>';
    html += '  </div>';
    html += '  <div class="stamp-status-text">' + (isCollected ? '取得済み' : '未取得') + '</div>';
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
