export type KitchenShape = 'I-Line' | 'L-Shape' | 'U-Shape';
export type ModuleType = 'Atas Saja' | 'Bawah Saja' | 'Full Set';

export interface ProjectInput {
  shape: KitchenShape;
  sides: number[]; // lengths in meters
  moduleType: ModuleType;
  useGranite: boolean;
  granitePrice: number;
  plywoodPrice: number;
  hplPrice: number;
  laborWageFull: number;
  laborWageBottom: number;
  laborWageTop: number;
  drawerRailPrice: number;
  hingePrice: number;
  gluePrice: number;
  sinkStoveHoles: number;
  drawerCount: number;
  clientInfo?: {
    name: string;
    address: string;
    phone: string;
  };
}

export interface EstimationResult {
  id: string;
  timestamp: number;
  clientInfo?: {
    name: string;
    address: string;
    phone: string;
  };
  summary: {
    shape: KitchenShape;
    moduleType: ModuleType;
    grossLength: number;
    netLength: number;
  };
  rab: {
    item: string;
    qty: number;
    unit: string;
    price: number;
    total: number;
  }[];
  topTable: {
    item: string;
    qty: number;
    unit: string;
    price: number;
    total: number;
  }[];
  cuttingList: {
    part: string;
    length: number;
    width: number;
    qty: number;
  }[];
  analysis: {
    totalHpp: number;
    sellingPrice: number;
    profit: number;
    margin: number;
  };
}
