import { createOperator } from '@/mocks/operator';
import { createLeader } from '@/mocks/leader';
import { createStyleGroup } from '@/mocks/style';
import { createSizeGroup } from '@/mocks/size';
import { createProblem } from '@/mocks/problem';
import { createTargetGroup } from '@/mocks/target';
import type {
  ActiveTargetGroup,
  GasFunctions,
  Leader,
  Operator,
} from '../../shared/contracts';

const mockStyles = createStyleGroup(7000);
const mockTargets = createTargetGroup(mockStyles);
const mockActiveTargetGroups: ActiveTargetGroup = Object.create(null);

export const gasMock: GasFunctions = {
  getMembers: () => {
    const leaders: Leader[] = [];
    const operators: Operator[] = [];

    Array.from({ length: 200 }).forEach((_, i) => {
      if (i % 40 === 0) {
        leaders.push(createLeader());
      } else {
        operators.push(createOperator());
      }
    });

    return { leaders, operators };
  },
  getStyles: () => mockStyles,
  getSizes: () => createSizeGroup(7000),
  getTargets: () => mockTargets,
  getActiveTargetGroups: () => structuredClone(mockActiveTargetGroups),
  getProblems: () =>
    Array.from({ length: 20 }, (_, i) =>
      createProblem(i + 1, i + 2, i % 5 === 0 ? '' : undefined),
    ),
  addTarget: (formData) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const sortedPrcs = [...formData.prcs].sort((a, b) =>
          a.localeCompare(b, undefined, { numeric: true }),
        );
        const key = `${formData.line}|${formData.shift}|${formData.style}|${sortedPrcs.join(', ')}`;
        if (!mockActiveTargetGroups[key]) {
          mockActiveTargetGroups[key] = [];
        }
        const entry = {
          size: formData.size,
          prcs: sortedPrcs,
          workingHour: formData.workingHour,
          manPower: formData.operators.length,
        };
        const idx = mockActiveTargetGroups[key].findIndex(
          (e) => e.size === formData.size,
        );
        if (idx >= 0) {
          mockActiveTargetGroups[key][idx] = entry;
        } else {
          mockActiveTargetGroups[key].push(entry);
        }
        console.log(formData);
        resolve(true);
      }, 2000);
    });
  },
  addOutput: (formData) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log(formData);
        resolve(true);
      }, 2000);
    });
  },
  addProblem: (formData) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log(formData);
        resolve(true);
      }, 2000);
    });
  },
  updateProblem: ({ rowNumber, action }) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log({ rowNumber, action });
        resolve(true);
      }, 2000);
    });
  },
};
