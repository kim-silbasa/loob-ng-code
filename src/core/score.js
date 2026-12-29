/** 100 kung walang mali, bawas 10 bawat mali, 40 ang pinakamababa. */
export const scoreFor = miss => Math.max(40, 100 - miss * 10);
