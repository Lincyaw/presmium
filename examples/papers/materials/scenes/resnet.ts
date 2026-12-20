// He et al., Table 2. Every view uses these same measurements.
export const data = [
  {label:'18 layers', first:27.94, second:27.88},
  {label:'34 layers', first:28.54, second:25.03},
]
export const gap = (index:number) => (data[index]!.first - data[index]!.second).toFixed(2)
