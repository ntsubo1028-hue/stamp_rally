/* ========================================
   URL・QR判定モジュール (js/qr.js)
======================================== */
var QR_PARAM_KEY = "qr";

function getQueryParam(key) {
  var query = window.location.search;
  if (!query || query.length < 2) return null;
  query = query.substring(1);
  var vars = query.split("&");
  for (var i = 0; i < vars.length; i++) {
    var pair = vars[i].split("=");
    try {
      if (decodeURIComponent(pair[0]) === key) {
        return pair.length > 1 ? decodeURIComponent(pair[1].replace(/\+/g, " ")) : "";
      }
    } catch (e) {
      if (pair[0] === key) return pair.length > 1 ? pair[1] : "";
    }
  }
  return null;
}

function findStampByQrPattern(stampList, qrValue) {
  if (!stampList) return null;
  for (var i = 0; i < stampList.length; i++) {
    if (stampList[i].qrPattern === qrValue) {
      return stampList[i];
    }
  }
  return null;
}
