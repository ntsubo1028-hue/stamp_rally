/* ========================================
   初期化・イベント制御モジュール (js/main.js)
======================================== */
var STAMP_JSON_URL = "stamps.json";

function loadStampConfig(callback) {
  var xhr = new XMLHttpRequest();
  xhr.open("GET", STAMP_JSON_URL, true);
  xhr.onreadystatechange = function() {
    if (xhr.readyState === 4) {
      if (xhr.status === 200 || xhr.status === 0) {
        try {
          var data = JSON.parse(xhr.responseText);
          callback(null, data);
        } catch (e) {
          callback(e, null);
        }
      } else {
        callback(new Error("HTTP Status: " + xhr.status), null);
      }
    }
  };
  xhr.send(null);
}

function init() {
  var note = document.getElementById("storage-note");
  if (note && !STORAGE_AVAILABLE) {
    note.style.display = "block";
  }

  loadStampConfig(function(err, stampConfig) {
    if (err || !stampConfig) {
      showNotice("スタンプデータの読み込みに失敗しました。通信環境やJSONファイルをご確認ください。", "notice-error");
      return;
    }

    var stampList = stampConfig.stamps || [];
    var configuredCount = typeof stampConfig.stampCount === "number" ? stampConfig.stampCount : stampList.length;
    var maxCount = configuredCount < stampList.length ? configuredCount : stampList.length;

    var collectedIds = loadCollectedIds();
    var newlyGotId = null;

    var qrValue = getQueryParam(QR_PARAM_KEY);
    if (qrValue !== null) {
      var matchedStamp = findStampByQrPattern(stampList, qrValue);

      if (!matchedStamp) {
        showNotice("無効なQRコードです。会場のQRコードを読み取ってください。", "notice-error");
      } else if (collectedIds.indexOf(matchedStamp.id) !== -1) {
        showNotice("「" + matchedStamp.label + "」のスタンプはすでに取得済みです。", "notice-info");
      } else {
        collectedIds.push(matchedStamp.id);
        saveCollectedIds(collectedIds);
        newlyGotId = matchedStamp.id;
        showNotice("🌸 スタンプゲット！「" + matchedStamp.label + "」を押しました！", "notice-get");
        spawnSakuraPetals();
      }
    }

    renderStamps(stampConfig, collectedIds, newlyGotId);

    var btnExchange = document.getElementById("btn-exchange");
    if (btnExchange) {
      btnExchange.onclick = function() {
        if (this.disabled) return;
        var ok = window.confirm(
          "【スタッフ確認用】\n" +
          "このボタンはスタッフが押してください。\n\n" +
          "景品をお渡ししましたか？\n" +
          "OKを押すと「交換済み」になり、元に戻せません。"
        );
        if (ok) {
          setExchanged();
          updateExchangeButton(loadCollectedIds().length, maxCount);
          showNotice("景品の交換が完了しました。ご参加ありがとうございました！", "notice-info");
        }
      };
    }

    var btnReset = document.getElementById("btn-debug-reset");
    if (btnReset) {
      btnReset.onclick = function(e) {
        if (e && e.preventDefault) e.preventDefault();
        clearAllStorage();
        window.location.href = window.location.pathname;
      };
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
