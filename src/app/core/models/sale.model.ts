export interface SaleSummary {
  SALEMAN: string;
  MMONTH: string;        
  MAIN_TITLE: string;    
  SALE_AMOUNT: number;  
  TARGET_AMOUNT: number; 
  ACH_TARGET: number;    
  TOTAL_QTY: number;     
}
export interface SaleDetail {
  SALE_DATE: string;   
  SALEMAN: string;
  MMONTH: string;
  MAIN_TITLE: string;
  SALE_AMOUNT: number;
  TOTAL_QTY: number;
}


export interface SaleStats {
  totalAmount: number;
  totalQty: number;
  totalItems: number;
  totalTargetAmount: number;
  achievementRate: number; 
}

export interface SaleItem {
  itemId: string;        
  itemTitle: string;  
}

export interface MonthSummary {
  MMONTH: string;       
  totalAmount: number;
  totalQty: number;
  totalTargetAmount: number;
}
export interface GroupedItemSummary {
  mainTitle: string;
  totalAmount: number;
  totalQty: number;
}
