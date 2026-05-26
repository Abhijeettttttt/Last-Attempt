export interface StateInfo {
  code: string;               // e.g., "MH", "KA", "TN"
  name: string;               // e.g., "Maharashtra", "Karnataka"
  type: 'state' | 'union_territory';
  examCount: number;
}
