export const categoryIds = ['concentration', 'water-quality', 'flow', 'level', 'gas'] as const;
export type CategoryId = (typeof categoryIds)[number];

export interface Category {
  id: CategoryId;
  name: { zh: string; en: string };
  desc: { zh: string; en: string };
  placeholder: string;
}

export const categories: Category[] = [
  {
    id: 'concentration',
    name: { zh: '专用浓度', en: 'Concentration Meters' },
    desc: {
      zh: '超声波矿浆浓度计、超声波污泥浓度计',
      en: 'Ultrasonic slurry and sludge concentration meters',
    },
    placeholder: '/images/placeholders/concentration.svg',
  },
  {
    id: 'water-quality',
    name: { zh: '水质分析', en: 'Water Quality Analyzers' },
    desc: {
      zh: 'pH/ORP、荧光法溶解氧、悬浮物、浊度、电导率、泥水界面、余氯在线分析仪',
      en: 'Online pH/ORP, optical DO, suspended solids, turbidity, conductivity, sludge blanket and residual chlorine analyzers',
    },
    placeholder: '/images/placeholders/water-quality.svg',
  },
  {
    id: 'flow',
    name: { zh: '流量检测', en: 'Flow Meters' },
    desc: {
      zh: '超声波（固定/便携/手持）、电磁、涡轮、涡街流量计及超声波明渠流量计',
      en: 'Ultrasonic (fixed, portable, handheld), electromagnetic, turbine and vortex flowmeters, and open channel flowmeters',
    },
    placeholder: '/images/placeholders/flow.svg',
  },
  {
    id: 'level',
    name: { zh: '液位检测', en: 'Level Meters' },
    desc: {
      zh: '一体式/分体式超声波液位计、液位差计、导波雷达及 80G 雷达液位计',
      en: 'Integrated and split ultrasonic level meters, level difference meters, guided wave radar and 80 GHz radar level meters',
    },
    placeholder: '/images/placeholders/level.svg',
  },
  {
    id: 'gas',
    name: { zh: '气体检测', en: 'Gas Detection' },
    desc: {
      zh: '气体涡轮流量计、硫化氢检测仪、甲烷报警仪、四合一在线及便携式气体探测器',
      en: 'Gas turbine flowmeters, H2S detectors, methane alarms, 4-in-1 online and portable gas detectors',
    },
    placeholder: '/images/placeholders/gas.svg',
  },
];

export const getCategory = (id: CategoryId): Category => {
  const c = categories.find((x) => x.id === id);
  if (!c) throw new Error(`Unknown category: ${id}`);
  return c;
};
