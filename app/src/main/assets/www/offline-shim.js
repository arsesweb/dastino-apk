/* Offline bundle shim — no perchance engine needed */
window.DASTINO_OFFLINE = true;
window.generatorName = window.generatorName || "p62n1rjst6";
window.generatorPublicId = window.generatorPublicId || "offline";
window.TABLE_CALM_URL = "audio/table-calm.mp3";
(function(){
  function off(){ try{ toast("بخش آنلاین فقط در نسخه سایت فعال است 🌐"); }catch(e){} }
  window.netQueue = off; window.netMkroom = off; window.netJoin = off;
})();