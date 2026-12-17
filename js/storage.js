/* ========================================
   ストレージ管理モジュール (js/storage.js)
   イベント（月日＋イベント名）とバージョンごとに保存領域を分離
======================================== */
var STORAGE_PREFIX_STAMPS = "stamp_rally_collected";
var STORAGE_PREFIX_EXCHANGED = "stamp_rally_exchanged";

var memoryStore = {
  stamps: {},
  exchanged: {},
  unavailable: false
};

function hasLocalStorage() {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      memoryStore.unavailable = true;
      return false;
    }
    var testKey = "__stamp_test__";
    window.localStorage.setItem(testKey, "1");
    window.localStorage.removeItem(testKey);
    return true;
  } catch (e) {
    memoryStore.unavailable = true;
    return false;
  }
}

var STORAGE_AVAILABLE = hasLocalStorage();

function buildEventScopeId(stampConfig) {
  var datePart = (stampConfig && stampConfig.eventDate) ? String(stampConfig.eventDate) : "default-date";
  var namePart = (stampConfig && stampConfig.eventName) ? String(stampConfig.eventName) : "default-event";
  var verPart = (stampConfig && stampConfig.version) ? String(stampConfig.version) : "1.0.0";
  return encodeURIComponent(datePart + "_" + namePart + "_v" + verPart);
}

function getStampsStorageKey(scopeId) {
  return STORAGE_PREFIX_STAMPS + ":" + scopeId;
}

function getExchangedStorageKey(scopeId) {
  return STORAGE_PREFIX_EXCHANGED + ":" + scopeId;
}

function loadCollectedIds(scopeId) {
  if (!STORAGE_AVAILABLE) {
    var memList = memoryStore.stamps[scopeId];
    return memList ? memList.slice() : [];
  }
  try {
    var raw = window.localStorage.getItem(getStampsStorageKey(scopeId));
    if (!raw) return [];
    var parsed = JSON.parse(raw);
    return Object.prototype.toString.call(parsed) === "[object Array]" ? parsed : [];
  } catch (e) {
    var fallbackList = memoryStore.stamps[scopeId];
    return fallbackList ? fallbackList.slice() : [];
  }
}

function saveCollectedIds(scopeId, ids) {
  memoryStore.stamps[scopeId] = ids.slice();
  if (!STORAGE_AVAILABLE) return;
  try {
    window.localStorage.setItem(getStampsStorageKey(scopeId), JSON.stringify(ids));
  } catch (e) {
  }
}

function isExchanged(scopeId) {
  if (!STORAGE_AVAILABLE) {
    return !!memoryStore.exchanged[scopeId];
  }
  try {
    return window.localStorage.getItem(getExchangedStorageKey(scopeId)) === "true";
  } catch (e) {
    return !!memoryStore.exchanged[scopeId];
  }
}

function setExchanged(scopeId) {
  memoryStore.exchanged[scopeId] = true;
  if (!STORAGE_AVAILABLE) return;
  try {
    window.localStorage.setItem(getExchangedStorageKey(scopeId), "true");
  } catch (e) {
  }
}

function clearEventStorage(scopeId) {
  if (memoryStore.stamps[scopeId]) {
    delete memoryStore.stamps[scopeId];
  }
  if (memoryStore.exchanged[scopeId]) {
    delete memoryStore.exchanged[scopeId];
  }
  if (!STORAGE_AVAILABLE) return;
  try {
    window.localStorage.removeItem(getStampsStorageKey(scopeId));
    window.localStorage.removeItem(getExchangedStorageKey(scopeId));
  } catch (e) {
  }
}
