function getMembersFromSheet(): { leaders: Leader[]; operators: Operator[] } {
  const {
    database: { spreadsheetId, sheetNames },
  } = SPREADSHEET_CONFIG;

  const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  const sheet = spreadsheet.getSheetByName(sheetNames.member);
  if (!sheet) throw new Error(`Sheet '${sheetNames.member}' tidak ditemukan`);

  const [, ...data]: CellValue[][] = sheet.getDataRange().getValues();

  const leaders: Leader[] = [];
  const operators: Operator[] = [];

  data.forEach((row) => {
    const nip = toString(row[0]);
    const name = toString(row[1]);
    const division = toString(row[2]);
    const section = toString(row[3]);
    const job = toString(row[4]);

    if (!nip) return;

    if (job.toLowerCase().includes('leader')) {
      leaders.push({ nip, name, division, section, job });
    } else {
      operators.push({ nip, name, division, section, job });
    }
  });

  return { leaders, operators };
}

// Dipakai saat menyusun blok LKH. Cache singkat mengurangi waktu baca sheet
// dan memperpendek masa ScriptLock.
function getMembers(): ReturnType<GasFunctions['getMembers']> {
  return withErrorLogging_('getMembers', () =>
    getOrSetCache('members', getMembersFromSheet, { ttl: 10 * 60 }),
  );
}

function getStylesFromSheet(): StyleGroup {
  const {
    lkh: { spreadsheetId, sheetNames },
  } = SPREADSHEET_CONFIG;

  const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  const sheet = spreadsheet.getSheetByName(sheetNames.spoAndPrc);
  if (!sheet)
    throw new Error(`Sheet '${sheetNames.spoAndPrc}' tidak ditemukan`);

  const data: CellValue[][] = sheet
    .getRange(3, 1, sheet.getLastRow() - 2, 6)
    .getValues();

  const index: StyleGroup = Object.create(null);

  data.forEach((row) => {
    const styleCode = toString(row[0]);
    const spo = toString(row[2]);
    const style = toString(row[3]);
    const prc = toString(row[4]).toUpperCase();
    const part = toString(row[5]);

    if (!spo) return;

    if (!index[spo]) {
      index[spo] = { style, styleCode, parts: Object.create(null) };
    }

    const styleParts = index[spo].parts;

    if (prc && /^PRC\d{2}$/.test(prc) && !styleParts[prc]) {
      styleParts[prc] = part;
    }
  });

  return index;
}

function getStyles(): ReturnType<GasFunctions['getStyles']> {
  return withErrorLogging_('getStyles', () =>
    getOrSetCache('styles', getStylesFromSheet, { ttl: 3 * 60 * 60 }),
  );
}

function getSizesFromSheet(): SizeGroup {
  const {
    database: { spreadsheetId, sheetNames },
  } = SPREADSHEET_CONFIG;

  const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  const sheet = spreadsheet.getSheetByName(sheetNames.spoAndSize);
  if (!sheet)
    throw new Error(`Sheet '${sheetNames.spoAndSize}' tidak ditemukan`);

  const [, ...data]: CellValue[][] = sheet.getDataRange().getValues();

  const index: SizeGroup = Object.create(null);
  const seen: Record<string, Set<string>> = Object.create(null);

  data.forEach((row) => {
    const spo = toString(row[0]);
    const size = toString(row[2]);

    if (!spo || !size) return;

    if (!index[spo]) {
      index[spo] = [];
      seen[spo] = new Set<string>();
    }

    if (seen[spo].has(size)) return;

    seen[spo].add(size);
    index[spo].push(size);
  });

  return index;
}

function getSizes(): ReturnType<GasFunctions['getSizes']> {
  return withErrorLogging_('getSizes', () =>
    getOrSetCache('sizes', getSizesFromSheet, { ttl: 3 * 60 * 60 }),
  );
}

function getProblems(): ReturnType<GasFunctions['getProblems']> {
  return withErrorLogging_('getProblems', () => {
    const {
      tprDirbon: { spreadsheetId, sheetNames },
    } = SPREADSHEET_CONFIG;
    const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
    const sheet = spreadsheet.getSheetByName(sheetNames.problem);
    if (!sheet)
      throw new Error(`Sheet '${sheetNames.problem}' tidak ditemukan`);

    const [, ...data]: CellValue[][] = sheet.getDataRange().getValues();
    const problems: Problem[] = [];

    data.forEach((row, index) => {
      const timestamp = toDateTimeString(row[0]);
      const line = toString(row[1]);
      const problem = toString(row[2]);
      const pic = toString(row[3]) as PIC;
      const start = toDateTimeString(row[4]);
      const finish = toDateTimeString(row[5]);
      const id = toNumber(row[7]);
      const rowNumber = index + 2;

      if (!finish) {
        problems.push({ id, timestamp, line, problem, pic, start, rowNumber });
      }
    });

    return problems;
  });
}

function getTargetsFromSheet(): TargetPAGroup {
  const {
    targetIE: { spreadsheetId, sheetNames },
  } = SPREADSHEET_CONFIG;
  const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  const sheet = spreadsheet.getSheetByName(sheetNames.targetPA);
  if (!sheet) throw new Error(`Sheet '${sheetNames.targetPA}' tidak ditemukan`);

  const data: CellValue[][] = sheet
    .getRange(4, 1, sheet.getLastRow() - 3, 20)
    .getValues();

  const index: TargetPAGroup = Object.create(null);

  data.forEach((row) => {
    const styleCode = toString(row[0]);
    const prc = toString(row[4]).toUpperCase();
    const target = toNumber(row[19]);

    if (!styleCode || !/^PRC\d{2}$/.test(prc)) return;
    if (!Number.isFinite(target) || target < 0) return;

    const styleCodePrc = `${styleCode}|${prc}`;

    index[styleCodePrc] = target;
  });

  return index;
}

function getTargets(): ReturnType<GasFunctions['getTargets']> {
  return withErrorLogging_('getTargets', () =>
    getOrSetCache('targets', getTargetsFromSheet, { ttl: 2 * 60 * 60 }),
  );
}
