import type { UploadResponse } from '../App';

export const getDemoSalesSession = (): UploadResponse => {
  const channels = ['Direct Sales', 'Partner Network', 'Online Store', 'Enterprise Referral'];

  // Monthly Revenue & Target Trend
  const trendData = [
    { Date: '2024-01', Revenue: 142000, Profit: 56800, Target: 130000, Volume: 1420 },
    { Date: '2024-02', Revenue: 168000, Profit: 72200, Target: 140000, Volume: 1650 },
    { Date: '2024-03', Revenue: 195000, Profit: 84300, Target: 150000, Volume: 1910 },
    { Date: '2024-04', Revenue: 178000, Profit: 74600, Target: 160000, Volume: 1720 },
    { Date: '2024-05', Revenue: 215000, Profit: 98900, Target: 170000, Volume: 2180 },
    { Date: '2024-06', Revenue: 242000, Profit: 112000, Target: 180000, Volume: 2450 },
    { Date: '2024-07', Revenue: 230000, Profit: 101200, Target: 190000, Volume: 2290 },
    { Date: '2024-08', Revenue: 285000, Profit: 134000, Target: 200000, Volume: 2890 },
  ];

  // Sales by Region (Column & Donut)
  const regionData = [
    { Region: 'North America', Revenue: 485000, Profit: 218000, Share: 42 },
    { Region: 'Europe', Revenue: 340000, Profit: 149000, Share: 29 },
    { Region: 'Asia Pacific', Revenue: 210000, Profit: 88000, Share: 18 },
    { Region: 'Latin America', Revenue: 85000, Profit: 34000, Share: 7 },
    { Region: 'Middle East', Revenue: 45000, Profit: 19000, Share: 4 },
  ];

  // Sales by Product Category (Bar & Pie)
  const productData = [
    { Product: 'Enterprise Suite', Sales: 389000, Margin: 64, Units: 389 },
    { Product: 'DataLens Pro', Sales: 312000, Margin: 58, Units: 1560 },
    { Product: 'Analytics Module', Sales: 224000, Margin: 72, Units: 746 },
    { Product: 'Cloud Storage 1TB', Sales: 134000, Margin: 81, Units: 2680 },
    { Product: 'DataLens Basic', Sales: 78000, Margin: 45, Units: 1560 },
    { Product: 'Cloud Storage 100GB', Sales: 28000, Margin: 88, Units: 2800 },
  ];

  // Performance Matrix (Radar)
  const radarData = [
    { dimension: 'Revenue Growth', actual: 92, target: 80 },
    { dimension: 'Profit Margin', actual: 86, target: 75 },
    { dimension: 'Customer Satisfaction', actual: 94, target: 90 },
    { dimension: 'Market Share', actual: 78, target: 70 },
    { dimension: 'User Retention', actual: 89, target: 85 },
    { dimension: 'Sales Velocity', actual: 82, target: 75 },
  ];

  // Revenue vs Profit Correlation (Scatter)
  const scatterData = [
    { x: 1200, y: 480, size: 24, Product: 'Enterprise Suite', Region: 'North America' },
    { x: 2400, y: 920, size: 40, Product: 'DataLens Pro', Region: 'Europe' },
    { x: 800, y: 350, size: 18, Product: 'Analytics Module', Region: 'Asia Pacific' },
    { x: 3100, y: 1240, size: 55, Product: 'Enterprise Suite', Region: 'North America' },
    { x: 1800, y: 720, size: 30, Product: 'DataLens Pro', Region: 'North America' },
    { x: 950, y: 410, size: 22, Product: 'Cloud Storage 1TB', Region: 'Europe' },
    { x: 2700, y: 1100, size: 48, Product: 'Enterprise Suite', Region: 'Asia Pacific' },
    { x: 1500, y: 610, size: 26, Product: 'Analytics Module', Region: 'Latin America' },
  ];

  // Heatmap Matrix
  const heatmapData = [
    { row: 'North America', col: 'Direct Sales', value: 94 },
    { row: 'North America', col: 'Partner Network', value: 82 },
    { row: 'North America', col: 'Online Store', value: 68 },
    { row: 'Europe', col: 'Direct Sales', value: 78 },
    { row: 'Europe', col: 'Partner Network', value: 89 },
    { row: 'Europe', col: 'Online Store', value: 54 },
    { row: 'Asia Pacific', col: 'Direct Sales', value: 62 },
    { row: 'Asia Pacific', col: 'Partner Network', value: 71 },
    { row: 'Asia Pacific', col: 'Online Store', value: 88 },
  ];

  // Target Gauge
  const gaugeData = [
    { name: 'Achieved', value: 1165000, fill: '#0ea5e9' },
    { name: 'Remaining', value: 335000, fill: '#e2e8f0' }
  ];

  // Column statistics for Power BI schema display
  const columns = [
    { name: 'Transaction_ID', type: 'object', general_type: 'categorical', missing: 0, unique: 5000 },
    { name: 'Date', type: 'datetime64[ns]', general_type: 'date', missing: 0, unique: 730, min: '2023-01-01', max: '2024-12-31' },
    { name: 'Region', type: 'object', general_type: 'categorical', missing: 0, unique: 5, top_values: { 'North America': 2000, 'Europe': 1500, 'Asia Pacific': 750, 'Latin America': 500, 'Middle East': 250 } },
    { name: 'Product', type: 'object', general_type: 'categorical', missing: 0, unique: 6, top_values: { 'DataLens Pro': 1500, 'Enterprise Suite': 1000, 'Analytics Module': 900 } },
    { name: 'Sales_Channel', type: 'object', general_type: 'categorical', missing: 0, unique: 4, top_values: { 'Direct Sales': 2200, 'Partner Network': 1400, 'Online Store': 1400 } },
    { name: 'Quantity', type: 'int64', general_type: 'numeric', missing: 0, unique: 18, mean: 8.4, min: 1, max: 20, outliers: 12 },
    { name: 'Unit_Price', type: 'float64', general_type: 'numeric', missing: 0, unique: 120, mean: 198.50, min: 9.99, max: 999.99, outliers: 4 },
    { name: 'Revenue', type: 'float64', general_type: 'numeric', missing: 0, unique: 4800, mean: 1665.20, min: 9.99, max: 19999.80, outliers: 15 },
    { name: 'Profit', type: 'float64', general_type: 'numeric', missing: 0, unique: 4750, mean: 718.40, min: 2.99, max: 9999.90, outliers: 8 },
  ];

  // KPI Cards stats
  const kpi_stats = [
    { col: 'Total Revenue', total: 1165000, mean: 145625, max: 285000, delta_pct: 18.4, sparkline: [142, 168, 195, 178, 215, 242, 230, 285] },
    { col: 'Net Profit', total: 501000, mean: 62625, max: 134000, delta_pct: 22.1, sparkline: [56, 72, 84, 74, 98, 112, 101, 134] },
    { col: 'Units Sold', total: 16510, mean: 2063, max: 2890, delta_pct: 12.6, sparkline: [1420, 1650, 1910, 1720, 2180, 2450, 2290, 2890] },
    { col: 'Avg Order Value', total: 1665, mean: 1665, max: 3450, delta_pct: 5.8, sparkline: [1200, 1350, 1420, 1390, 1510, 1600, 1580, 1665] },
  ];

  const charts = [
    {
      id: 'trend_area_revenue',
      type: 'area',
      title: 'Revenue & Profit Trend Over Time',
      xAxis: 'Date',
      yAxis: ['Revenue', 'Profit'],
      data: trendData,
    },
    {
      id: 'region_column_sales',
      type: 'column',
      title: 'Revenue & Profit by Region',
      xAxis: 'Region',
      yAxis: ['Revenue', 'Profit'],
      data: regionData,
    },
    {
      id: 'product_bar_sales',
      type: 'bar',
      title: 'Top Product Sales Performance',
      xAxis: 'Product',
      yAxis: ['Sales'],
      data: productData,
    },
    {
      id: 'region_donut_share',
      type: 'doughnut',
      title: 'Regional Market Share Breakdown',
      xAxis: 'Region',
      yAxis: ['Share'],
      data: regionData,
    },
    {
      id: 'radar_performance_matrix',
      type: 'radar',
      title: 'Multi-Dimension Performance Spiderweb',
      xAxis: 'dimension',
      yAxis: ['actual', 'target'],
      data: radarData,
    },
    {
      id: 'scatter_revenue_profit',
      type: 'scatter',
      title: 'Revenue vs Profit Correlation matrix',
      xAxis: 'x',
      yAxis: ['y'],
      colorBy: 'Region',
      data: scatterData,
    },
    {
      id: 'heatmap_channel_region',
      type: 'heatmap',
      title: 'Channel Efficiency Heatmap Matrix',
      xAxis: 'col',
      yAxis: ['value'],
      data: heatmapData,
      columns: channels,
    },
    {
      id: 'combo_revenue_volume',
      type: 'combo',
      title: 'Revenue (Columns) vs Sales Volume (Line Overlay)',
      xAxis: 'Date',
      barAxis: 'Revenue',
      lineAxis: 'Volume',
      yAxis: ['Revenue', 'Volume'],
      data: trendData,
    },
    {
      id: 'gauge_revenue_target',
      type: 'gauge',
      title: 'Annual Revenue Goal Target Achievement (78%)',
      xAxis: 'name',
      yAxis: ['value'],
      data: gaugeData,
    }
  ];

  return {
    session_id: 'demo-powerbi-sales-2024',
    filename: 'Global_PowerBI_Sales_Dashboard_2024.xlsx',
    profile: {
      total_rows: 5000,
      total_columns: 9,
      duplicates: 0,
      quality_score: 98.5,
      columns,
      charts,
      kpi_stats,
    }
  };
};
