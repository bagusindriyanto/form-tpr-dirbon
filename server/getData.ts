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
    getOrSetCache('styles', getStylesFromSheet, { ttl: 6 * 60 * 60 }),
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
    getOrSetCache('sizes', getSizesFromSheet, { ttl: 6 * 60 * 60 }),
  );
}

function getProblems(): ReturnType<GasFunctions['getProblems']> {
  return withErrorLogging_('getProblems', () => {
    const {
      tprDirbon: { spreadsheetId, sheetNames },
    } = SPREADSHEET_CONFIG;
    const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
    const sheet = spreadsheet.getSheetByName(sheetNames.kanban);
    if (!sheet) throw new Error(`Sheet '${sheetNames.kanban}' tidak ditemukan`);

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
    getOrSetCache('targets', getTargetsFromSheet, { ttl: 6 * 60 * 60 }),
  );
}

function getActiveTargetGroupsFromSheet(): ActiveTargetGroup {
  const {
    database: { spreadsheetId, sheetNames },
  } = SPREADSHEET_CONFIG;
  const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  const sheet = spreadsheet.getSheetByName(sheetNames.target);
  if (!sheet) throw new Error(`Sheet '${sheetNames.target}' tidak ditemukan`);

  const index: ActiveTargetGroup = Object.create(null);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return index;

  // Baca kolom B..L saja (tanggal s.d. workingHour)
  const data: CellValue[][] = sheet
    .getRange(2, 2, lastRow - 1, 11)
    .getValues();
  const date1 = getShiftDate('1');
  const date2 = getShiftDate('2');
  const sameDate = (a: CellValue, b: Date) =>
    a instanceof Date &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  data.forEach((row) => {
    const shift = toString(row[2]) as Shift;
    const activeDate = shift === '1' ? date1 : shift === '2' ? date2 : null;
    if (!activeDate || !sameDate(row[0], activeDate)) return;

    const line = toString(row[1]);
    const style = toString(row[4]);
    const size = toString(row[7]).toUpperCase();
    if (!line || !style || !size) return;

    const prcs = toString(row[5])
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    const manPower = toNumber(row[9]);
    const workingHour = toNumber(row[10]);

    const key = `${line}|${shift}|${style}|${prcs.join(', ')}`;
    if (!index[key]) index[key] = [];

    const existingIdx = index[key].findIndex((entry) => entry.size === size);
    const entry: ActiveTargetEntry = { size, prcs, workingHour, manPower };
    if (existingIdx >= 0) {
      index[key][existingIdx] = entry;
    } else {
      index[key].push(entry);
    }
  });

  return index;
}

function getActiveTargetGroups(): ReturnType<
  GasFunctions['getActiveTargetGroups']
> {
  return withErrorLogging_('getActiveTargetGroups', () =>
    getOrSetCache('activeTargetGroups', getActiveTargetGroupsFromSheet, {
      ttl: 3 * 60,
    }),
  );
}
