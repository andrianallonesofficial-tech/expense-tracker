// Expense Tracker backend — Google Apps Script + Google Sheet
// Setup:
// 1. Create a Google Sheet, Extensions > Apps Script, paste this file.
// 2. Project Settings > Script Properties: add ACCESS_TOKEN = a long private password only you know.
// 3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
//    (Anyone can reach the URL, but every request must include your ACCESS_TOKEN.)
// 4. Copy the Web App URL into the website's "Apps Script Web App URL" field.

const SHEET_NAME = 'Transactions';
const HEADERS = ['id','date','type','amount','description','source','category','created_at'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    const expected = PropertiesService.getScriptProperties().getProperty('ACCESS_TOKEN');
    if (!expected) return json_({ok:false,error:'ACCESS_TOKEN not set in Script Properties.'});
    if (body.token !== expected) return json_({ok:false,error:'Invalid token.'});

    const sh = sheet_();

    if (body.action === 'list') {
      const values = sh.getDataRange().getValues();
      const rows = values.slice(1).filter(r => r[0]).map(r => ({
        id:r[0], date:(r[1] instanceof Date?Utilities.formatDate(r[1],Session.getScriptTimeZone(),'yyyy-MM-dd'):String(r[1]).slice(0,10)), type:r[2], amount:Number(r[3]),
        description:r[4], source:r[5], category:r[6], created_at:r[7]
      })).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
      return json_({ok:true,transactions:rows});
    }

    if (body.action === 'add') {
      const t = body.transaction || {};
      const amount = Number(t.amount);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(t.date||'')) || ['expense','income','transfer_out','transfer_in'].indexOf(t.type)===-1 || !(amount > 0) || amount > 100000000) return json_({ok:false,error:'Date, type, and positive amount are required.'});
      const id = Utilities.getUuid();
      sh.appendRow([id,t.date,t.type,amount,String(t.description||'').slice(0,200),String(t.source||'').slice(0,50),String(t.category||'').slice(0,50),new Date().toISOString()]);
      return json_({ok:true,id:id});
    }

    if (body.action === 'delete') {
      const values = sh.getDataRange().getValues();
      for (let i = values.length - 1; i >= 1; i--) {
        if (values[i][0] === body.id) { sh.deleteRow(i + 1); return json_({ok:true}); }
      }
      return json_({ok:false,error:'Transaction not found.'});
    }

    return json_({ok:false,error:'Unknown action.'});
  } catch (err) {
    return json_({ok:false,error:String(err)});
  }
}

function doGet() {
  return json_({ok:true,service:'expense-tracker'});
}
