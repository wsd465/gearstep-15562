/* Each transition applies before the indicated tick. Times start at zero. */
function tape(ranges, jumps) {
  const actions = [];
  for (const [a, b] of ranges) actions.push([a, 'KeyD', true], [b, 'KeyD', false]);
  for (const t of jumps) actions.push([t, 'Space', true], [t + 1, 'Space', false]);
  return actions.sort((a, b) => a[0] - b[0]);
}
export const ride = tape([[0, 112]], [52]);
export const leap = tape([[0, 112]], [52, 160]);
export const finish = tape(
  [
    [0, 129],
    [217, 982],
    [1024, 1118],
    [1220, 1527],
    [1615, 1949],
  ],
  [42, 217, 342, 505, 634, 702, 898, 1024, 1220, 1433, 1615, 1733],
);
export const recovery = tape(
  [
    [0, 109],
    [241, 930],
  ],
  [20, 241, 369],
);
