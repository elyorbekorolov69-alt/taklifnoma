// Google Apps Script: so'rovnoma javoblarini Telegram botga yuboradi.
// Token va chat ID kodga YOZILMAYDI: Project Settings > Script properties ga kiriting:
//   BOT_TOKEN = @BotFather bergan token
//   CHAT_ID   = sizning Telegram ID raqamingiz
function doPost(e) {
  try {
    var text = String(JSON.parse(e.postData.contents).text || '');
    if (!text || text.length > 12000) return reply(false);

    // Spamdan himoya: soatiga ko'pi bilan 20 ta ariza
    var cache = CacheService.getScriptCache();
    var count = Number(cache.get('count') || 0);
    if (count >= 20) return reply(false);
    cache.put('count', String(count + 1), 3600);

    var p = PropertiesService.getScriptProperties();
    var url = 'https://api.telegram.org/bot' + p.getProperty('BOT_TOKEN') + '/sendMessage';
    for (var i = 0; i < text.length; i += 4000) {
      var res = UrlFetchApp.fetch(url, {
        method: 'post',
        payload: { chat_id: p.getProperty('CHAT_ID'), text: text.slice(i, i + 4000) },
        muteHttpExceptions: true
      });
      if (res.getResponseCode() !== 200) return reply(false);
    }
    return reply(true);
  } catch (err) {
    return reply(false);
  }
}

function reply(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok }))
    .setMimeType(ContentService.MimeType.JSON);
}
