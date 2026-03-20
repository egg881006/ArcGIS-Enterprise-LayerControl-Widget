import { ImmutableObject } from 'jimu-core';

export interface LayerConfig {
  layerId: string;       // 圖層的唯一 ID
  title: string;         // 顯示在清單中的名稱
  metadataUrl: string;   // 對應的 GeoNetwork 詮釋資料連結
  showOpacity: boolean;  // 是否顯示透明度調整拉桿
  showLegend: boolean;   // 是否顯示圖例
}

export interface Config {
  layerSettings: LayerConfig[]; // 儲存所有圖層的配置清單
}

export type IMConfig = ImmutableObject<Config>;