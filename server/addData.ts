function addTarget(targetFormData: TargetFormData) {
  withErrorLogging_('addTarget', () =>
    withScriptLock(() => {
      const {
        database: { spreadsheetId, sheetNames },
      } = SPREADSHEET_CONFIG;
      const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
      const sheet = spreadsheet.getSheetByName(sheetNames.target);
      if (!sheet)
        throw new Error(`Sheet '${sheetNames.target}' tidak ditemukan`);

      const createdAt = new Date();
      const {
        line,
        shift,
        spo,
        style,
        prcs,
        parts,
        size,
        molding,
        workingHour,
        leader,
        operators,
        target,
        isManualTarget,
      } = targetFormData;
      const manPower = operators.length;

      const lastRow = sheet.getLastRow();
      const nextRow = lastRow + 1;

      const recordDate = getShiftDate(shift);
      const targetId = [toDateSerial(recordDate), line, shift, spo].join('-');

      const finalTarget = adjustTarget(sheet, {
        lastRow,
        recordDate,
        shift,
        line,
        spo,
        style,
        prcs,
        size,
        workingHour,
        manPower,
        fallbackTarget: target,
        isManualTarget,
      });

      sheet.appendRow([
        createdAt,
        `=IF(
          D${nextRow}=2,
          INT(A${nextRow})+IF(
            MOD(A${nextRow},1)>=IF(
              WEEKDAY(INT(A${nextRow}),2)=7,
              TIME(19,30,0),
              TIME(19,0,0)
            ),
            1,
            0
          ),
          INT(A${nextRow})
        )`,
        line,
        shift,
        spo,
        style,
        prcs.join(', '),
        parts.join(', '),
        size,
        molding,
        manPower,
        workingHour,
        leader,
        operators.join(', '),
        finalTarget,
        `=ROW()`,
        targetId,
      ]);

      // sheet.getRange(`B${nextRow}`).setNumberFormat('yyyy-MM-dd');
      invalidateCache('activeTargetGroups');
    }),
  );
}

function addOutput(outputFormData: OutputFormData) {
  withErrorLogging_('addOutput', () =>
    withScriptLock(() => {
      const createdAt = new Date();
      const {
        line,
        shift,
        // type,
        spo,
        style,
        prcs,
        parts,
        size,
        hour,
        actual,
        repair,
        reject,
      } = outputFormData;
      const recordDate = getShiftDate(shift);

      const target = getTarget(outputFormData, recordDate);
      if (!target) {
        throw new Error(
          `Target untuk Tanggal ${toDateString(recordDate)} Shift ${shift} Line ${line} SPO ${spo} ${prcs.join(', ')} Size ${size} tidak ditemukan.`,
        );
      }

      // 1. Menambahkan formData ke LKH
      // if (line.startsWith('D')) {
      //   updateLKH('dirbon', outputFormData, recordDate);
      // } else if (line.startsWith('T')) {
      //   updateLKH('tpr', outputFormData, recordDate);
      // }

      // 2. Menambahkan formData ke Trial Form TPR Dirbon
      const {
        database: { spreadsheetId, sheetNames },
      } = SPREADSHEET_CONFIG;
      const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
      const sheet = spreadsheet.getSheetByName(sheetNames.output);
      if (!sheet)
        throw new Error(`Sheet '${sheetNames.output}' tidak ditemukan`);
      const lastRow = sheet.getLastRow();
      const nextRow = lastRow + 1;

      sheet.appendRow([
        createdAt,
        `=IF(
          D${nextRow}=2,
          INT(A${nextRow})+IF(
            MOD(A${nextRow},1)>=IF(
              WEEKDAY(INT(A${nextRow}),2)=7,
              TIME(19,30,0),
              TIME(19,0,0)
            ),
            1,
            0
          ),
          INT(A${nextRow})
        )`,
        line,
        shift,
        'SPO',
        spo,
        style,
        `=XLOOKUP(G${nextRow},'Database SPO'!$B$2:$B,'Database SPO'!$C$2:$C, XLOOKUP(F${nextRow},'Database SPO'!$A$2:$A,'Database SPO'!$C$2:$C, "NOT FOUND", 0), 0)`,
        prcs.join(', '),
        parts.join(', '),
        size,
        hour,
        actual,
        repair ?? 0,
        reject ?? 0,
        `=REGEXREPLACE(UPPER(C${nextRow}),"^([TD])0+","$1")`,
      ]);

      // sheet.getRange(`B${nextRow}`).setNumberFormat('yyyy-MM-dd');
    }),
  );
}

function addProblem(problemFormData: ProblemFormData) {
  withErrorLogging_('addProblem', () =>
    withScriptLock(() => {
      const {
        tprDirbon: { spreadsheetId, sheetNames },
      } = SPREADSHEET_CONFIG;
      const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
      const sheet = spreadsheet.getSheetByName(sheetNames.problem);
      if (!sheet)
        throw new Error(`Sheet '${sheetNames.problem}' tidak ditemukan`);

      const createdAt = new Date();
      const { line, hour, problem, pic } = problemFormData;
      const shift = getShiftByTimestamp(createdAt);
      const recordDate = getShiftDate(shift);
      const week = getISOWeek(createdAt);
      const section = line.startsWith('T')
        ? 'TPR'
        : line.startsWith('D')
          ? 'Dirbon'
          : 'Unknown';

      sheet.appendRow([
        createdAt,
        line,
        problem,
        pic,
        null,
        null,
        recordDate,
        `=ROW()-1`,
        week,
        section,
        null,
        shift,
        hour,
      ]);
    }),
  );
}
