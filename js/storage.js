/* ========================================
   ストレージ管理モジュール (js/storage.js)
======================================== */
var STORAGE_KEY_STAMPS = "stamp_rally_collected_v1";
var STORAGE_KEY_EXCHANGED = "stamp_rally_exchanged_v1";

var memoryStore = {
  stamps: [],
  exchanged: false,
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

function loadCollectedIds() {
  if (!STORAGE_AVAILABLE) {
    return memoryStore.stamps.slice();
  }
  try {
    var raw = window.localStorage.getItem(STORAGE_KEY_STAMPS);
    if (!raw) return [];
    var parsed = JSON.parse(raw);
    return Object.prototype.toString.call(parsed) === "[object Array]" ? parsed : [];
  } catch (e) {
    return memoryStore.stamps.slice();
  }
}

function saveCollectedIds(ids) {
  memoryStore.stamps = ids.slice();
  if (!STORAGE_AVAILABLE) return;
  try {
    window.localStorage.setItem(STORAGE_KEY_STAMPS, JSON.stringify(ids));
  } catch (e) {
  }
}

function isExchanged() {
  if (!STORAGE_AVAILABLE) {
    return memoryStore.exchanged;
  }
  try {
    return window.localStorage.getItem(STORAGE_KEY_EXCHANGED) === "true";
  } catch (e) {
    return memoryStore.exchanged;
  }
}

function setExchanged() {
  memoryStore.exchanged = true;
  if (!STORAGE_AVAILABLE) return;
  try {
    window.localStorage.setItem(STORAGE_KEY_EXCHANGED, "true");
  } catch (e) {
  }
}

function clearAllStorage() {
  memoryStore.stamps = [];
  memoryStore.exchanged = false;
  if (!STORAGE_AVAILABLE) return;
  try {
    window.localStorage.removeItem(STORAGE_KEY_STAMPS);
    window.localStorage.removeItem(STORAGE_KEY_EXCHANGED);
  } catch (e) {
  }
}
