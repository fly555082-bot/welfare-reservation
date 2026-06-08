/**
 * 단원구노인복지관 회원 조회 GAS API
 *
 * 구글시트 구조 (시트명: "회원목록")
 * A열: 회원번호  B열: 이름  C열: 생년월일(선택)  D열: 연락처(선택)
 *
 * 배포 방법:
 * 1. Google Apps Script 편집기에서 이 코드 붙여넣기
 * 2. [배포] → [새 배포] → 유형: 웹앱
 * 3. 실행 계정: 나(본인), 액세스 권한: 모든 사용자
 * 4. 배포 후 URL을 index.html의 GAS_URL 상수에 입력
 */

// ── 설정 ──────────────────────────────────────────
const SHEET_NAME   = '회원목록';  // 시트명 (변경 시 수정)
const COL_MEMBER_NUM = 0;          // 회원번호 열 인덱스 (A=0)
const COL_NAME       = 1;          // 이름 열 인덱스    (B=1)
// ──────────────────────────────────────────────────

function doGet(e) {
  // CORS 허용 (GitHub Pages → GAS)
  const output = handleRequest(e);
  return output;
}

function handleRequest(e) {
  const params    = e.parameter || {};
  const memberNum = String(params.memberNum || '').trim();

  if (!memberNum) {
    return json({ error: '회원번호를 입력해주세요.' });
  }

  let sheet;
  try {
    sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  } catch (err) {
    return json({ error: '스프레드시트 접근 오류' });
  }

  if (!sheet) {
    return json({ error: `"${SHEET_NAME}" 시트를 찾을 수 없습니다.` });
  }

  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return json({ error: '회원 데이터가 없습니다.' });

  // 데이터 범위: 헤더 제외하고 읽기
  const data = sheet.getRange(2, 1, lastRow - 1, Math.max(COL_NAME + 1, 2)).getValues();

  for (let i = 0; i < data.length; i++) {
    const row     = data[i];
    const rowNum  = String(row[COL_MEMBER_NUM] || '').trim();
    const rowName = String(row[COL_NAME]        || '').trim();

    if (rowNum === memberNum) {
      if (!rowName) return json({ error: '이름 정보가 없습니다.' });
      return json({ name: rowName, memberNum: memberNum });
    }
  }

  return json({ error: '등록되지 않은 회원번호입니다.' });
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * 테스트용 (Apps Script 편집기에서 직접 실행)
 */
function testLookup() {
  const fakeEvent = { parameter: { memberNum: '12345' } };
  const result = handleRequest(fakeEvent);
  Logger.log(result.getContent());
}
