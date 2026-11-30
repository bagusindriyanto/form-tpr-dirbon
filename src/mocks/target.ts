import type { TargetPAGroup, StyleGroup } from '../../shared/contracts';

/**
 * Membuat mock TargetPAGroup dari StyleGroup yang sudah ada.
 * Key-nya: `styleCode|PRC`, value: target per jam (angka acak 40-120).
 */
export const createTargetGroup = (styleGroup: StyleGroup): TargetPAGroup => {
  const targets: TargetPAGroup = Object.create(null);

  for (const spo of Object.keys(styleGroup)) {
    const { styleCode, parts } = styleGroup[spo];
    if (!styleCode) continue;

    for (const prc of Object.keys(parts)) {
      const key = `${styleCode}|${prc}`;
      targets[key] = Math.floor(Math.random() * 81) + 40; // 40-120
    }
  }

  return targets;
};
