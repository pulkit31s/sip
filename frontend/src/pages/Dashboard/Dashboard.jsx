// src/pages/Dashboard/Dashboard.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  LinearProgress,
  Chip,
  Alert,
  Paper,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  InputAdornment,
  Drawer,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Slider,
  Tooltip as MuiTooltip,
  Switch,
  FormControlLabel,
  CircularProgress,
} from '@mui/material';
import {
  Warning,
  Search,
  NotificationsNone,
  Settings,
  AccountBalanceWallet,
  SwapHoriz,
  Verified,
  SentimentSatisfied,
  DragIndicator,
  OpenInFull,
  AddCircleOutline,
  FiberManualRecord,
} from '@mui/icons-material';
import {
  Line,
  LineChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Legend,
} from 'recharts';

const schemaConfig = {
  inventory: {
    label: 'Inventory',
    route: '/inventory',
    fields: {
      name: ['product', 'productName'],
      sku: ['sku'],
      category: ['category'],
      quantity: ['qty', 'stock'],
      unitPrice: ['price', 'unit_price', 'unitprice'],
      reorderPoint: ['reorder', 'reorder_point'],
      location: ['warehouse', 'bin'],
      supplier: ['vendor'],
      status: ['state'],
    },
    defaults: { status: 'In Stock' },
  },
  demand: {
    label: 'Demand',
    route: '/demand',
    fields: {
      name: ['product', 'productName'],
      category: ['category'],
      currentDemand: ['current', 'current_demand'],
      forecastedDemand: ['forecast', 'forecasted', 'forecast_demand'],
      accuracy: ['accuracy', 'confidence'],
      trend: ['trend'],
    },
    defaults: { trend: 'up' },
  },
  pricing: {
    label: 'Pricing',
    route: '/pricing',
    fields: {
      name: ['product', 'productName'],
      sku: ['sku'],
      category: ['category'],
      currentPrice: ['current', 'current_price'],
      suggestedPrice: ['suggested', 'recommended', 'suggested_price'],
      priceChange: ['change', 'price_change'],
      competitiveStatus: ['competitive', 'status'],
      autoPricing: ['auto', 'auto_pricing'],
      demandScore: ['demand_score'],
      competitorAvg: ['competitor_avg', 'competitor_average'],
    },
    defaults: { autoPricing: false, competitiveStatus: 'Competitive' },
  },
  loyalty: {
    label: 'Loyalty',
    route: '/loyalty',
    fields: {
      name: ['customer', 'member', 'fullName'],
      tier: ['tier'],
      points: ['points'],
      engagementLevel: ['engagement', 'engagement_level'],
      joinDate: ['join_date', 'memberSince'],
      totalSpent: ['total_spent', 'spent'],
      achievements: ['achievements', 'badges'],
    },
    defaults: { tier: 'Bronze' },
  },
  supplier: {
    label: 'Supplier',
    route: '/suppliers',
    fields: {
      name: ['supplier', 'vendor'],
      category: ['category'],
      rating: ['rating'],
      onTimeDelivery: ['on_time', 'on_time_delivery'],
      qualityScore: ['quality', 'quality_score'],
      totalOrders: ['orders', 'total_orders'],
      status: ['status'],
      email: ['email'],
      phone: ['phone'],
      address: ['address'],
    },
    defaults: { status: 'Active' },
  },
};

const normalizeKey = (value) => value.toLowerCase().replace(/[\s_-]/g, '');

const buildFieldMap = (fields) => {
  const map = {};
  Object.entries(fields).forEach(([field, aliases]) => {
    map[normalizeKey(field)] = field;
    aliases.forEach((alias) => {
      map[normalizeKey(alias)] = field;
    });
  });
  return map;
};

const schemaFieldMaps = Object.fromEntries(
  Object.entries(schemaConfig).map(([key, config]) => [key, buildFieldMap(config.fields)])
);

const coerceValue = (raw) => {
  const trimmed = raw.trim();
  if (/^true$/i.test(trimmed)) return true;
  if (/^false$/i.test(trimmed)) return false;
  const percentMatch = trimmed.match(/^(-?\d+(?:\.\d+)?)%$/);
  if (percentMatch) return Number(percentMatch[1]);
  const numberMatch = trimmed.match(/^-?\d+(?:\.\d+)?$/);
  if (numberMatch) return Number(trimmed);
  return trimmed;
};

const parseKeyValueText = (text) => {
  const entries = [];
  text.split(/\r?\n/).forEach((line) => {
    const cleaned = line.trim();
    if (!cleaned) return;
    const delimiter = cleaned.includes(':') ? ':' : cleaned.includes('=') ? '=' : null;
    if (!delimiter) return;
    const [rawKey, ...rest] = cleaned.split(delimiter);
    const rawValue = rest.join(delimiter).trim();
    if (!rawKey || !rawValue) return;
    entries.push({ key: rawKey.trim(), value: rawValue });
  });
  return entries;
};

const buildSchemaObject = (schemaKey, entries) => {
  const fieldMap = schemaFieldMaps[schemaKey];
  const config = schemaConfig[schemaKey];
  const result = { ...config.defaults };
  entries.forEach(({ key, value }) => {
    const targetField = fieldMap[normalizeKey(key)];
    if (targetField) {
      result[targetField] = coerceValue(value);
    }
  });
  return result;
};

const dashboardPalette = {
  bg: '#f5f7fb',
  panel: '#ffffff',
  panelSoft: '#f7f9fc',
  panelTint: '#f2f5fc',
  panelBorder: '#e6e9f2',
  textPrimary: '#0d1117',
  textSecondary: '#24292f',
  textMuted: '#57606a',
  brand: '#2d5bff',
  brandSoft: '#e9efff',
  accentGreen: '#2ac17e',
  accentOrange: '#ff8a4c',
  accentPurple: '#6d6bff',
};

const widgetSurfaceSx = {
  py: 2,
  px: 2,
  background: dashboardPalette.panel,
  border: `1px solid ${dashboardPalette.panelBorder}`,
  boxShadow: '0 6px 18px rgba(20, 34, 74, 0.05)',
  borderRadius: 3,
  color: dashboardPalette.textPrimary,
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
};

const MetricCard = ({ title, value, change, subtitle, color, progress, icon, showProgress = false, sparkline = [] }) => (
  <Card
    sx={{
      height: '100%',
      background: dashboardPalette.panel,
      border: `1px solid ${dashboardPalette.panelBorder}`,
      color: dashboardPalette.textPrimary,
      boxShadow: '0 8px 20px rgba(20, 34, 74, 0.06)',
      borderRadius: 2.5,
    }}
  >
    <CardContent sx={{ p: 2.75 }}>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1.75}>
        <Box
          sx={{
            width: 42,
            height: 42,
            borderRadius: 2,
            backgroundColor: `${color}1a`,
            color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {icon}
        </Box>
        <Chip
          label={`${change >= 0 ? '+' : ''}${change}%`}
          size="small"
          sx={{
            height: 24,
            fontSize: 12,
            fontWeight: 700,
            backgroundColor: `${change >= 0 ? dashboardPalette.accentGreen : dashboardPalette.accentOrange}1a`,
            color: change >= 0 ? dashboardPalette.accentGreen : dashboardPalette.accentOrange,
          }}
        />
      </Box>
      <Typography variant="subtitle1" sx={{ color: dashboardPalette.textSecondary, fontWeight: 600, textAlign: 'center' }}>
        {title}
      </Typography>
      <Typography variant="h4" sx={{ mt: 0.5, fontWeight: 800, letterSpacing: '-0.02em', textAlign: 'center' }}>
        {value}
      </Typography>
      <Typography variant="body2" sx={{ display: 'block', mt: 0.9, color: dashboardPalette.textMuted, fontSize: 13, textAlign: 'center' }}>
        {subtitle}
      </Typography>
      {sparkline.length > 0 && (
        <Box sx={{ mt: 1.2, height: 36 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sparkline.map((point, idx) => ({ idx, point }))}>
              <Line type="monotone" dataKey="point" stroke={color} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Box>
      )}
      {showProgress && (
        <LinearProgress
          variant="determinate"
          value={progress}
          sx={{
            mt: 1.8,
            height: 6,
            borderRadius: 99,
            backgroundColor: '#edf0f7',
            '& .MuiLinearProgress-bar': {
              backgroundColor: color,
            },
          }}
        />
      )}
    </CardContent>
  </Card>
);

const AlertItem = ({ title, description, time, accent }) => (
  <Paper
    variant="outlined"
    sx={{
      p: 2,
      mb: 2,
      borderRadius: 2,
      borderColor: dashboardPalette.panelBorder,
      background: dashboardPalette.panel,
      color: dashboardPalette.textPrimary,
      boxShadow: '0 10px 24px rgba(20, 34, 74, 0.06)',
    }}
  >
    <Box display="flex" justifyContent="space-between" alignItems="center">
      <Box>
        <Box display="flex" alignItems="center" gap={1}>
          <Warning sx={{ color: accent }} fontSize="small" />
          <Typography variant="subtitle2">{title}</Typography>
        </Box>
        <Typography variant="body2" sx={{ color: dashboardPalette.textSecondary, mt: 0.5 }}>
          {description}
        </Typography>
      </Box>
      <Typography variant="caption" sx={{ color: dashboardPalette.textMuted }}>
        {time}
      </Typography>
    </Box>
  </Paper>
);

const KpiRow = ({ label, value, target, color }) => (
  <Box sx={{ mb: 2 }}>
    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
      <Typography variant="body2" sx={{ color: dashboardPalette.textSecondary }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ color: dashboardPalette.textPrimary, fontWeight: 600 }}>
        {value}
      </Typography>
    </Box>
    <LinearProgress
      variant="determinate"
      value={target}
      sx={{
        height: 6,
        borderRadius: 99,
        backgroundColor: '#edf0f7',
        '& .MuiLinearProgress-bar': { backgroundColor: color },
      }}
    />
  </Box>
);

// ✅ Main Dashboard Component
function Dashboard() {
  const navigate = useNavigate();
  const [dashboardData] = useState({
    metrics: {
      totalRevenue: '$2.45M',
      revenueTrend: '+12%',
      revenueChange: 12,
      revenueProgress: 64,
      inventoryTurnover: '8.5',
      inventoryTrend: '-2%',
      inventoryChange: -2,
      inventoryProgress: 42,
      supplierPerformance: '94%',
      supplierTrend: 'Stable',
      supplierChange: 1,
      supplierProgress: 78,
      customerSatisfaction: '4.7/5',
      customerTrend: '+0.1',
      customerChange: 1,
      customerProgress: 86,
    },
    salesData: [
      { week: 'Week 1', actual: 24, forecast: 22 },
      { week: 'Week 2', actual: 36, forecast: 30 },
      { week: 'Week 3', actual: 58, forecast: 44 },
      { week: 'Week 4', actual: 62, forecast: 56 },
    ],
    categoryData: [
      { name: 'Electronics', value: 45, color: '#6d6bff' },
      { name: 'Grocery', value: 25, color: '#21d07a' },
      { name: 'Apparel', value: 18, color: '#ff8a4c' },
      { name: 'Home', value: 12, color: '#7b61ff' },
    ],
    alerts: [
      {
        title: 'Low Stock: Region A-12',
        description: 'Safety stock for Home category below 15%.',
        time: '12m ago',
        accent: '#ff8a4c',
      },
      {
        title: 'Lead Time Delay: Supplier X',
        description: 'Shipment delayed by 48h due to port congestion.',
        time: '2h ago',
        accent: '#6d6bff',
      },
      {
        title: 'Price Variance Alert',
        description: 'Pricing drift detected in 5% of SKUs.',
        time: '5h ago',
        accent: '#21d07a',
      },
    ],
    kpis: [
      { label: 'Order Fulfillment Rate', value: '92%', target: 92, color: '#6d6bff' },
      { label: 'Warehouse Utilization', value: '78%', target: 78, color: '#21d07a' },
      { label: 'Fleet Efficiency', value: '64%', target: 64, color: '#ff8a4c' },
      { label: 'Eco-Impact Sustainability', value: '88%', target: 88, color: '#7b61ff' },
    ],
  });
  const [intakeText, setIntakeText] = useState('');
  const [targetSchema, setTargetSchema] = useState('inventory');
  const [parsedData, setParsedData] = useState(null);
  const [parseError, setParseError] = useState(null);
  const [timeFilter, setTimeFilter] = useState('week');
  const [metricMode, setMetricMode] = useState('revenue');
  const [role, setRole] = useState('Admin');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [customizeMode, setCustomizeMode] = useState(false);
  const [addWidgetOpen, setAddWidgetOpen] = useState(false);
  const [newWidgetType, setNewWidgetType] = useState('geoHeatmap');
  const [newWidgetChart, setNewWidgetChart] = useState('line');
  const [newWidgetRange, setNewWidgetRange] = useState('30');
  const [dragWidgetId, setDragWidgetId] = useState(null);
  const [mapZoom, setMapZoom] = useState(1);
  const [mapCategoryFilter, setMapCategoryFilter] = useState('All');

  const defaultWidgets = [
    { id: 'salesOverview', size: 'large' },
    { id: 'comparison', size: 'medium' },
    { id: 'inventoryHealth', size: 'medium' },
    { id: 'supplierSnapshot', size: 'medium' },
    { id: 'customerEngagement', size: 'large' },
    { id: 'geoHeatmap', size: 'large' },
    { id: 'quickImport', size: 'large' },
  ];

  const [widgets, setWidgets] = useState(() => {
    const saved = localStorage.getItem('dashboard_widget_layout_v1');
    return saved ? JSON.parse(saved) : defaultWidgets;
  });

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      setLastUpdated(new Date());
    }, 15000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  const { metrics, salesData, categoryData, alerts, kpis } = dashboardData;

  const salesSummaryByRange = {
    today: [
      { key: 'todaySales', title: 'Today\'s Sales', value: '$0.96M', change: 3.2, subtitle: 'vs yesterday', color: dashboardPalette.brand, icon: <AccountBalanceWallet sx={{ fontSize: 22 }} />, sparkline: [24, 28, 31, 26, 33, 35, 37] },
      { key: 'weeklyRevenue', title: 'Weekly Revenue', value: '$4.85M', change: 5.6, subtitle: '7-day trend', color: dashboardPalette.accentOrange, icon: <SwapHoriz sx={{ fontSize: 22 }} />, sparkline: [62, 64, 66, 70, 74, 77, 80] },
      { key: 'monthlyRevenue', title: 'Monthly Revenue', value: '$18.4M', change: 8.4, subtitle: '30-day trend', color: dashboardPalette.accentGreen, icon: <Verified sx={{ fontSize: 22 }} />, sparkline: [140, 145, 148, 151, 158, 162, 170] },
      { key: 'satisfaction', title: 'Customer Satisfaction', value: metrics.customerSatisfaction, change: 4.2, subtitle: 'Customer sentiment', color: dashboardPalette.accentPurple, icon: <SentimentSatisfied sx={{ fontSize: 22 }} />, sparkline: [71, 73, 74, 76, 78, 80, 82], showProgress: true, progress: metrics.customerProgress },
    ],
    week: [
      { key: 'todaySales', title: 'Today\'s Sales', value: '$2.45M', change: 12, subtitle: 'vs last quarter', color: dashboardPalette.brand, icon: <AccountBalanceWallet sx={{ fontSize: 22 }} />, sparkline: [30, 32, 36, 35, 38, 40, 44] },
      { key: 'weeklyRevenue', title: 'Inventory Turnover', value: metrics.inventoryTurnover, change: -2, subtitle: 'Efficiency expert badge', color: dashboardPalette.accentOrange, icon: <SwapHoriz sx={{ fontSize: 22 }} />, sparkline: [82, 81, 80, 79, 78, 77, 76] },
      { key: 'monthlyRevenue', title: 'Supplier Performance', value: metrics.supplierPerformance, change: 1, subtitle: 'SLA compliance: High', color: dashboardPalette.accentGreen, icon: <Verified sx={{ fontSize: 22 }} />, sparkline: [88, 89, 90, 92, 91, 93, 94] },
      { key: 'satisfaction', title: 'Customer Satisfaction', value: metrics.customerSatisfaction, change: 4.2, subtitle: 'Customer sentiment', color: dashboardPalette.accentPurple, icon: <SentimentSatisfied sx={{ fontSize: 22 }} />, sparkline: [66, 68, 71, 73, 75, 77, 80], showProgress: true, progress: metrics.customerProgress },
    ],
    month: [
      { key: 'todaySales', title: 'Today\'s Sales', value: '$7.1M', change: 9.8, subtitle: 'month-to-date', color: dashboardPalette.brand, icon: <AccountBalanceWallet sx={{ fontSize: 22 }} />, sparkline: [50, 54, 57, 61, 64, 66, 70] },
      { key: 'weeklyRevenue', title: 'Weekly Revenue', value: '$12.9M', change: 6.1, subtitle: 'rolling 4-week', color: dashboardPalette.accentOrange, icon: <SwapHoriz sx={{ fontSize: 22 }} />, sparkline: [74, 77, 76, 79, 81, 84, 87] },
      { key: 'monthlyRevenue', title: 'Monthly Revenue', value: '$32.5M', change: 13.2, subtitle: 'monthly aggregate', color: dashboardPalette.accentGreen, icon: <Verified sx={{ fontSize: 22 }} />, sparkline: [170, 174, 179, 184, 191, 198, 204] },
      { key: 'satisfaction', title: 'Customer Satisfaction', value: '4.8/5.0', change: 5.1, subtitle: 'NPS trend', color: dashboardPalette.accentPurple, icon: <SentimentSatisfied sx={{ fontSize: 22 }} />, sparkline: [70, 72, 75, 77, 80, 83, 85], showProgress: true, progress: 88 },
    ],
  };

  const comparisonData = [
    { day: 'Mon', revenue: 120, orders: 82, returns: 11, profit: 34 },
    { day: 'Tue', revenue: 132, orders: 89, returns: 8, profit: 37 },
    { day: 'Wed', revenue: 141, orders: 94, returns: 13, profit: 41 },
    { day: 'Thu', revenue: 152, orders: 103, returns: 9, profit: 46 },
    { day: 'Fri', revenue: 160, orders: 111, returns: 10, profit: 49 },
    { day: 'Sat', revenue: 174, orders: 120, returns: 14, profit: 55 },
  ];

  const liveAlerts = [
    { id: 1, category: 'Low stock', severity: 'high', title: 'Electronics stock critical in Zone B', action: 'Reorder now' },
    { id: 2, category: 'Pricing conflict', severity: 'medium', title: 'Price mismatch with competitor feed', action: 'Review pricing' },
    { id: 3, category: 'Demand surge', severity: 'low', title: 'Demand spike in seasonal products', action: 'Adjust forecast' },
  ];

  const supplierSnapshot = [
    { name: 'Samsung Electronics', onTime: 94, fulfillment: 92, quality: 4.8, trend: [82, 84, 86, 88, 91, 93, 94] },
    { name: 'Nike Inc.', onTime: 89, fulfillment: 90, quality: 4.5, trend: [76, 79, 81, 84, 86, 88, 89] },
    { name: 'Dyson Ltd.', onTime: 76, fulfillment: 82, quality: 4.1, trend: [72, 73, 72, 74, 75, 76, 76] },
  ];

  const engagementTrend = [
    { week: 'W1', active: 320, repeat: 42, loyalty: 67 },
    { week: 'W2', active: 338, repeat: 45, loyalty: 70 },
    { week: 'W3', active: 355, repeat: 48, loyalty: 72 },
    { week: 'W4', active: 372, repeat: 52, loyalty: 75 },
  ];

  const customerSegmentation = [
    { name: 'Loyal', value: 44, color: '#2d5bff' },
    { name: 'Occasional', value: 32, color: '#6d6bff' },
    { name: 'New', value: 24, color: '#21d07a' },
  ];

  const heatmapRegions = [
    { region: 'North-East', sales: 82, growth: 12, category: 'Electronics' },
    { region: 'South', sales: 64, growth: 8, category: 'Grocery' },
    { region: 'Midwest', sales: 72, growth: 9, category: 'Home' },
    { region: 'West', sales: 90, growth: 14, category: 'Electronics' },
    { region: 'South-East', sales: 58, growth: 5, category: 'Apparel' },
    { region: 'North-West', sales: 70, growth: 10, category: 'Home' },
  ];

  const roleWidgets = {
    Admin: ['salesOverview', 'comparison', 'inventoryHealth', 'supplierSnapshot', 'customerEngagement', 'geoHeatmap', 'quickImport'],
    Manager: ['salesOverview', 'comparison', 'inventoryHealth', 'supplierSnapshot', 'quickImport'],
    Analyst: ['salesOverview', 'comparison', 'customerEngagement', 'geoHeatmap', 'quickImport'],
  };

  const getWidgetSpan = (widget) => {
    if (widget.id === 'salesOverview') {
      return { xs: 'span 1', md: 'span 2' };
    }

    // Place customerEngagement and geoHeatmap side-by-side on desktop
    if (widget.id === 'customerEngagement' || widget.id === 'geoHeatmap') {
      return { xs: 'span 1', md: 'span 1' };
    }

    if (widget.size === 'large') {
      return { xs: 'span 1', md: 'span 2' };
    }

    return { xs: 'span 1', md: 'span 1' };
  };

  const summaryCards = salesSummaryByRange[timeFilter];

  const handleWidgetDrop = (targetId) => {
    if (!dragWidgetId || dragWidgetId === targetId) return;
    const current = [...widgets];
    const fromIdx = current.findIndex((w) => w.id === dragWidgetId);
    const toIdx = current.findIndex((w) => w.id === targetId);
    if (fromIdx < 0 || toIdx < 0) return;
    const [moved] = current.splice(fromIdx, 1);
    current.splice(toIdx, 0, moved);
    setWidgets(current);
  };

  const handleResizeWidget = (id, size) => {
    setWidgets((prev) => prev.map((w) => (w.id === id ? { ...w, size } : w)));
  };

  const handleSaveLayout = () => {
    localStorage.setItem('dashboard_widget_layout_v1', JSON.stringify(widgets));
  };

  const handleAddWidget = () => {
    if (widgets.some((w) => w.id === newWidgetType)) {
      setAddWidgetOpen(false);
      return;
    }
    setWidgets((prev) => [...prev, { id: newWidgetType, size: 'medium', chart: newWidgetChart, range: newWidgetRange }]);
    setAddWidgetOpen(false);
  };

  const filteredRegions = heatmapRegions.filter((item) => mapCategoryFilter === 'All' || item.category === mapCategoryFilter);

  const renderWidget = (widgetId) => {
    if (widgetId === 'salesOverview') {
      return (
        <Paper sx={widgetSurfaceSx}>
          <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2} mb={2}>
            <Typography variant="h6">Real-Time Sales Overview</Typography>
            <Box display="flex" gap={1}>
              {['today', 'week', 'month'].map((filter) => (
                <Button
                  key={filter}
                  size="small"
                  variant={timeFilter === filter ? 'contained' : 'outlined'}
                  onClick={() => setTimeFilter(filter)}
                  sx={timeFilter === filter ? { background: dashboardPalette.brand, borderRadius: 2, fontWeight: 600, textTransform: 'none' } : { color: dashboardPalette.textSecondary, borderRadius: 2, fontWeight: 600, textTransform: 'none' }}
                >
                  {filter.charAt(0).toUpperCase() + filter.slice(1)}
                </Button>
              ))}
            </Box>
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(4, minmax(0, 1fr))' }, gap: 3 }}>
            {summaryCards.map(({ key, ...cardProps }) => (
              <MetricCard key={key} {...cardProps} />
            ))}
          </Box>
        </Paper>
      );
    }

    if (widgetId === 'comparison') {
      return (
        <Paper sx={widgetSurfaceSx}>
          <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1.5} mb={2}>
            <Typography variant="h6">Revenue, Orders & Profit</Typography>
            <Box display="flex" gap={1} flexWrap="wrap">
              {['revenue', 'orders', 'returns', 'profit'].map((mode) => (
                <Chip
                  key={mode}
                  label={mode.charAt(0).toUpperCase() + mode.slice(1)}
                  onClick={() => setMetricMode(mode)}
                  sx={{
                    background: metricMode === mode ? dashboardPalette.brandSoft : dashboardPalette.panelSoft,
                    color: metricMode === mode ? dashboardPalette.brand : dashboardPalette.textSecondary,
                    fontWeight: 600,
                  }}
                />
              ))}
              <Button size="small" variant="outlined" sx={{ borderRadius: 2, fontWeight: 600, textTransform: 'none' }}>CSV</Button>
              <Button size="small" variant="outlined" sx={{ borderRadius: 2, fontWeight: 600, textTransform: 'none' }}>PDF</Button>
            </Box>
          </Box>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={comparisonData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#edf0f7" />
              <XAxis dataKey="day" stroke={dashboardPalette.textMuted} />
              <YAxis stroke={dashboardPalette.textMuted} />
              <Tooltip
                contentStyle={{
                  background: dashboardPalette.panel,
                  border: `1px solid ${dashboardPalette.panelBorder}`,
                  borderRadius: 8,
                  color: dashboardPalette.textPrimary,
                }}
                labelStyle={{ color: dashboardPalette.textPrimary }}
              />
              <Legend />
              <Bar dataKey={metricMode} fill={dashboardPalette.brand} name={metricMode} radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Paper>
      );
    }

    if (widgetId === 'inventoryHealth') {
      return (
        <Paper
          sx={{
            ...widgetSurfaceSx,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
          }}
        >
          <Typography variant="h5" mb={2.5}>
            Live Inventory Health
          </Typography>

          <Box
            display="flex"
            gap={2}
            flexWrap="wrap"
            justifyContent="center"
            mb={2.5}
          >
            <Chip
              label="Healthy"
              sx={{
                px: 0.6,
                py: 1.5,
                fontSize: 13,
                bgcolor: "rgba(42,193,126,0.15)",
                color: dashboardPalette.accentGreen,
              }}
            />
            <Chip
              label="Low"
              sx={{
                px: 0.6,
                py: 1.5,
                fontSize: 13,
                bgcolor: "rgba(255,138,76,0.15)",
                color: dashboardPalette.accentOrange,
              }}
            />
            <Chip
              label="Critical"
              sx={{
                px: 0.6,
                py: 1.5,
                fontSize: 13,
                bgcolor: "rgba(224,79,95,0.15)",
                color: "#e04f5f",
              }}
            />
          </Box>

          <Grid container spacing={5} justifyContent="center">
            <Grid item xs={12} sm={6}>
              <Box textAlign="center">
                <Typography
                  variant="subtitle1"
                  sx={{
                    color: dashboardPalette.textSecondary,
                    fontWeight: 600,
                    mb: 1.5,
                  }}
                >
                  Total Stock Level
                </Typography>

                <Box position="relative" display="inline-flex">
                  <CircularProgress
                    variant="determinate"
                    value={76}
                    size={95}
                    thickness={4}
                    sx={{ color: dashboardPalette.brand }}
                  />
                  <Box
                    position="absolute"
                    top={0}
                    left={0}
                    bottom={0}
                    right={0}
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                  >
                    <Typography variant="h5" sx={{ fontWeight: 700 }}>
                      76%
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Box textAlign="center">
                <Typography
                  variant="subtitle1"
                  sx={{
                    color: dashboardPalette.textSecondary,
                    fontWeight: 600,
                    mb: 1.5,
                  }}
                >
                  Warehouse Capacity
                </Typography>

                <Box position="relative" display="inline-flex">
                  <CircularProgress
                    variant="determinate"
                    value={68}
                    size={95}
                    thickness={4}
                    sx={{ color: dashboardPalette.accentGreen }}
                  />
                  <Box
                    position="absolute"
                    top={0}
                    left={0}
                    bottom={0}
                    right={0}
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                  >
                    <Typography variant="h5" sx={{ fontWeight: 700 }}>
                      68%
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Grid>
          </Grid>

          <Button
            sx={{ mt: 2.5, py: 1, fontSize: 14, width: "60%", borderRadius: 2, fontWeight: 600, textTransform: 'none' }}
            variant="outlined"
            onClick={() => navigate("/inventory")}
          >
            View Details
          </Button>
        </Paper>
      );
    }

    if (widgetId === 'supplierSnapshot') {
      return (
        <Paper sx={widgetSurfaceSx}>
          <Typography variant="h5" mb={2.5}>Supplier Performance Snapshot</Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(3, minmax(0, 1fr))' },
              gap: 2.25,
              width: '100%',
              flexGrow: 1,
            }}
          >
            {supplierSnapshot.map((supplier) => (
              <Paper
                key={supplier.name}
                variant="outlined"
                sx={{
                  p: 1.75,
                  borderColor: dashboardPalette.panelBorder,
                  bgcolor: dashboardPalette.panelSoft,
                  borderRadius: 2,
                  minHeight: 140,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1.2}>
                  <Button size="small" onClick={() => navigate('/suppliers')} sx={{ textTransform: 'none', p: 0, fontSize: 16, fontWeight: 600 }}>
                    {supplier.name}
                  </Button>
                  <Chip label={`${supplier.quality} ★`} size="small" sx={{ px: 0.3, bgcolor: dashboardPalette.brandSoft, color: dashboardPalette.brand, fontSize: 12, fontWeight: 700 }} />
                </Box>
                <Typography variant="body2" sx={{ color: dashboardPalette.textSecondary, fontSize: 14 }}>
                  On-time: {supplier.onTime}% • Fulfillment: {supplier.fulfillment}%
                </Typography>
                <Box sx={{ mt: 2, height: 42 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={supplier.trend.map((point, idx) => ({ idx, point }))}>
                      <Line type="monotone" dataKey="point" stroke={dashboardPalette.accentGreen} strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </Box>
              </Paper>
            ))}
          </Box>
        </Paper>
      );
    }

    if (widgetId === 'customerEngagement') {
      return (
        <Paper sx={widgetSurfaceSx}>
          <Typography variant="h5" mb={2.5}>Customer Engagement Metrics</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <Paper variant="outlined" sx={{ p: 2.5, minHeight: 130, borderColor: dashboardPalette.panelBorder, bgcolor: dashboardPalette.panelSoft, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
                <Typography variant="subtitle1" sx={{ color: dashboardPalette.textSecondary, fontWeight: 700, mb: 0.8 }}>
                  Active Customers
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: dashboardPalette.textPrimary, letterSpacing: '-0.02em' }}>
                  14,250
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} md={4}>
              <Paper variant="outlined" sx={{ p: 2.5, minHeight: 130, borderColor: dashboardPalette.panelBorder, bgcolor: dashboardPalette.panelSoft, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
                <Typography variant="subtitle1" sx={{ color: dashboardPalette.textSecondary, fontWeight: 700, mb: 0.8 }}>
                  Repeat Purchase Rate
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: dashboardPalette.textPrimary, letterSpacing: '-0.02em' }}>
                  42%
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} md={4}>
              <Paper variant="outlined" sx={{ p: 2.5, minHeight: 130, borderColor: dashboardPalette.panelBorder, bgcolor: dashboardPalette.panelSoft, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
                <Typography variant="subtitle1" sx={{ color: dashboardPalette.textSecondary, fontWeight: 700, mb: 0.8 }}>
                  Loyalty Engagement
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: dashboardPalette.textPrimary, letterSpacing: '-0.02em' }}>
                  75%
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} md={5}>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={customerSegmentation} dataKey="value" cx="50%" cy="50%" innerRadius={64} outerRadius={104}>
                    {customerSegmentation.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </Grid>
            <Grid item xs={12} md={7}>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={engagementTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#edf0f7" />
                  <XAxis dataKey="week" stroke={dashboardPalette.textMuted} />
                  <YAxis stroke={dashboardPalette.textMuted} />
                  <Tooltip
                    contentStyle={{
                      background: dashboardPalette.panel,
                      border: `1px solid ${dashboardPalette.panelBorder}`,
                      borderRadius: 8,
                      color: dashboardPalette.textPrimary,
                    }}
                  />
                  <Area type="monotone" dataKey="active" stroke={dashboardPalette.brand} fill={dashboardPalette.brandSoft} />
                </AreaChart>
              </ResponsiveContainer>
            </Grid>
          </Grid>
        </Paper>
      );
    }

    if (widgetId === 'geoHeatmap') {
      return (
        <Paper sx={widgetSurfaceSx}>
          <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1.5} mb={2}>
            <Typography variant="h6">Geo-Based Sales Heatmap</Typography>
            <Box display="flex" gap={1}>
              <FormControl size="small" sx={{ minWidth: 140 }}>
                <InputLabel>Category</InputLabel>
                <Select value={mapCategoryFilter} label="Category" onChange={(e) => setMapCategoryFilter(e.target.value)}>
                  <MenuItem value="All">All</MenuItem>
                  <MenuItem value="Electronics">Electronics</MenuItem>
                  <MenuItem value="Grocery">Grocery</MenuItem>
                  <MenuItem value="Home">Home</MenuItem>
                  <MenuItem value="Apparel">Apparel</MenuItem>
                </Select>
              </FormControl>
              <Box sx={{ width: 140, px: 1 }}>
                <Typography variant="caption" sx={{ color: dashboardPalette.textSecondary }}>Zoom</Typography>
                <Slider value={mapZoom} min={0.8} max={1.4} step={0.1} onChange={(e, v) => setMapZoom(v)} size="small" />
              </Box>
            </Box>
          </Box>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 2,
              transform: `scale(${mapZoom})`,
              transformOrigin: 'top left',
            }}
          >
            {filteredRegions.map((item) => (
              <MuiTooltip key={item.region} title={`${item.region} • Sales: ${item.sales} • Growth: +${item.growth}%`}>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    borderColor: dashboardPalette.panelBorder,
                    backgroundColor: `rgba(45, 91, 255, ${Math.max(0.08, item.sales / 800)})`,
                    color: dashboardPalette.textPrimary,
                    borderRadius: 2,
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      transform: 'translateY(-3px)',
                      boxShadow: '0 8px 24px rgba(20, 34, 74, 0.12)',
                    },
                  }}
                >
                  <Typography variant="subtitle2" sx={{ color: dashboardPalette.textPrimary }}>{item.region}</Typography>
                  <Typography variant="caption" sx={{ color: dashboardPalette.textSecondary }}>${item.sales}M • +{item.growth}%</Typography>
                </Paper>
              </MuiTooltip>
            ))}
          </Box>
        </Paper>
      );
    }

    if (widgetId === 'quickImport') {
      return (
        <Paper sx={widgetSurfaceSx}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Box>
              <Typography variant="h6">Quick Text Import</Typography>
              <Typography variant="body2" sx={{ color: dashboardPalette.textSecondary }}>
                Paste key:value lines and convert to schema-ready data.
              </Typography>
            </Box>
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel>Target Schema</InputLabel>
              <Select
                value={targetSchema}
                onChange={(e) => setTargetSchema(e.target.value)}
                label="Target Schema"
                sx={{
                  backgroundColor: dashboardPalette.panelSoft,
                  color: dashboardPalette.textPrimary,
                }}
              >
                {Object.entries(schemaConfig).map(([key, config]) => (
                  <MenuItem key={key} value={key}>{config.label}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                label="Input text"
                placeholder="name: Samsung TV\nsku: TV-123\nprice: 499.99\nquantity: 24"
                fullWidth
                multiline
                minRows={8}
                value={intakeText}
                onChange={(e) => setIntakeText(e.target.value)}
                sx={{
                  '& .MuiInputBase-root': {
                    backgroundColor: dashboardPalette.panelSoft,
                    color: dashboardPalette.textPrimary,
                  },
                }}
              />
              {parseError && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  {parseError}
                </Alert>
              )}
              <Box display="flex" gap={2} mt={2}>
                <Button
                  variant="outlined"
                  onClick={handleConvert}
                  sx={{ borderColor: dashboardPalette.brand, color: dashboardPalette.brand, borderRadius: 2, fontWeight: 600, textTransform: 'none' }}
                >
                  Convert
                </Button>
                <Button
                  variant="contained"
                  onClick={handleSendToForm}
                  disabled={!parsedData}
                  sx={{ backgroundColor: dashboardPalette.brand, borderRadius: 2, fontWeight: 600, textTransform: 'none' }}
                >
                  Send to Form
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" gutterBottom>
                Parsed schema preview
              </Typography>
              <Paper
                variant="outlined"
                sx={{ p: 2, minHeight: 220, bgcolor: dashboardPalette.panelSoft, borderColor: dashboardPalette.panelBorder }}
              >
                <Box component="pre" sx={{ m: 0, fontSize: 12, whiteSpace: 'pre-wrap', color: dashboardPalette.textSecondary }}>
                  {parsedData ? JSON.stringify(parsedData, null, 2) : 'No data yet.'}
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Paper>
      );
    }

    return null;
  };

  const handleConvert = () => {
    setParseError(null);
    const entries = parseKeyValueText(intakeText);
    if (entries.length === 0) {
      setParsedData(null);
      setParseError('Add key:value lines to convert.');
      return;
    }
    const data = buildSchemaObject(targetSchema, entries);
    if (Object.keys(data).length === 0) {
      setParsedData(null);
      setParseError('No matching fields found for the selected schema.');
      return;
    }
    setParsedData(data);
  };

  const handleSendToForm = () => {
    if (!parsedData) return;
    const config = schemaConfig[targetSchema];
    sessionStorage.setItem(`draft_${targetSchema}`, JSON.stringify(parsedData));
    navigate(config.route);
  };

  return (
    <Box
      sx={{
        minHeight: { xs: 'calc(100vh - 56px)', sm: 'calc(100vh - 64px)' },
        width: '100%',
        boxSizing: 'border-box',
        color: dashboardPalette.textPrimary,
        background: dashboardPalette.bg,
        borderRadius: 0,
        p: { xs: 1.25, md: 2.75 },
        overflowX: 'hidden',
      }}
    >
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1.5} flexWrap="wrap" gap={2} px={0.5} pt={1}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>Supply Chain Dashboard</Typography>
          <Typography variant="body2" sx={{ color: dashboardPalette.textSecondary, mt: 0.5, opacity: 0.85 }}>
            Monitor enterprise operations in real time
          </Typography>
        </Box>
        <Box display="flex" alignItems="center" gap={1.5} flexWrap="wrap">
          <Chip
            icon={<FiberManualRecord sx={{ fontSize: '10px !important' }} />}
            label="Live"
            sx={{ bgcolor: 'rgba(42,193,126,0.12)', color: dashboardPalette.accentGreen, fontWeight: 600 }}
          />
          <Typography variant="caption" sx={{ color: dashboardPalette.textSecondary }}>
            Last updated: {lastUpdated.toLocaleTimeString()}
          </Typography>
          <FormControlLabel
            control={<Switch checked={autoRefresh} onChange={(e) => setAutoRefresh(e.target.checked)} size="small" />}
            label="Auto-refresh"
            sx={{ ml: 0.5, '& .MuiTypography-root': { fontSize: 12, color: dashboardPalette.textSecondary } }}
          />
          <TextField
            size="small"
            placeholder="Search enterprise supply chain..."
            sx={{
              width: { xs: 180, md: 280 },
              '& .MuiInputBase-root': {
                backgroundColor: dashboardPalette.panel,
                color: dashboardPalette.textPrimary,
                borderRadius: 2,
                boxShadow: '0 8px 20px rgba(20, 34, 74, 0.08)',
              },
              '& input::placeholder': { color: dashboardPalette.textMuted, opacity: 1 },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search sx={{ color: dashboardPalette.textMuted }} />
                </InputAdornment>
              ),
            }}
          />
          <IconButton sx={{ color: dashboardPalette.textSecondary }} onClick={() => setAlertsOpen(true)}>
            <NotificationsNone />
          </IconButton>
          <IconButton sx={{ color: dashboardPalette.textSecondary }} onClick={() => setCustomizeMode((v) => !v)}>
            <Settings />
          </IconButton>
          <Chip label={role} sx={{ bgcolor: dashboardPalette.brandSoft, color: dashboardPalette.brand, fontWeight: 600 }} />
          <FormControl size="small" sx={{ minWidth: 110 }}>
            <InputLabel>Role</InputLabel>
            <Select value={role} label="Role" onChange={(e) => setRole(e.target.value)}>
              <MenuItem value="Admin">Admin</MenuItem>
              <MenuItem value="Manager">Manager</MenuItem>
              <MenuItem value="Analyst">Analyst</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant={customizeMode ? 'contained' : 'outlined'}
            startIcon={<OpenInFull />}
            sx={customizeMode ? { background: dashboardPalette.brand, borderRadius: 2, fontWeight: 600, textTransform: 'none' } : { color: dashboardPalette.brand, borderRadius: 2, fontWeight: 600, textTransform: 'none' }}
            onClick={() => setCustomizeMode((v) => !v)}
          >
            Customize Dashboard
          </Button>
          {customizeMode && (
            <>
              <Button variant="outlined" startIcon={<AddCircleOutline />} onClick={() => setAddWidgetOpen(true)} sx={{ borderRadius: 2, fontWeight: 600, textTransform: 'none' }}>
                Add Widget
              </Button>
              <Button variant="outlined" onClick={handleSaveLayout} sx={{ borderRadius: 2, fontWeight: 600, textTransform: 'none' }}>Save Layout</Button>
            </>
          )}
        </Box>
      </Box>

      <Box
        sx={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
          gap: 2,
          alignItems: 'stretch',
          px: 0,
          pb: 1,
        }}
      >
        {widgets
          .filter((w) => roleWidgets[role].includes(w.id))
          .map((widget) => (
            <Box
              key={widget.id}
              sx={{
                minWidth: 0,
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gridColumn: getWidgetSpan(widget),
              }}
            >
              <Box
                draggable={customizeMode}
                onDragStart={() => setDragWidgetId(widget.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleWidgetDrop(widget.id)}
                sx={{ height: '100%' }}
              >
                {customizeMode && (
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Box display="flex" alignItems="center" gap={1} sx={{ color: dashboardPalette.textMuted }}>
                      <DragIndicator fontSize="small" />
                      <Typography variant="caption">Drag to reorder</Typography>
                    </Box>
                    <FormControl size="small" sx={{ minWidth: 110 }}>
                      <InputLabel>Size</InputLabel>
                      <Select value={widget.size} label="Size" onChange={(e) => handleResizeWidget(widget.id, e.target.value)}>
                        <MenuItem value="small">Small</MenuItem>
                        <MenuItem value="medium">Medium</MenuItem>
                        <MenuItem value="large">Large</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>
                )}
                {renderWidget(widget.id)}
              </Box>
            </Box>
          ))}
      </Box>

      <Drawer
        anchor="right"
        open={alertsOpen}
        onClose={() => setAlertsOpen(false)}
        PaperProps={{
          sx: {
            bgcolor: dashboardPalette.panelSoft,
            borderLeft: `1px solid ${dashboardPalette.panelBorder}`,
          },
        }}
      >
        <Box sx={{ width: 360, p: 2.25 }}>
          <Typography variant="h6" mb={2} sx={{ color: dashboardPalette.textPrimary }}>Real-Time Alerts</Typography>
          {liveAlerts.map((item) => (
            <Paper key={item.id} variant="outlined" sx={{ p: 2, mb: 1.5, borderColor: dashboardPalette.panelBorder, bgcolor: dashboardPalette.panel }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                <Chip
                  label={item.category}
                  size="small"
                  sx={{
                    bgcolor:
                      item.severity === 'high'
                        ? 'rgba(224,79,95,0.15)'
                        : item.severity === 'medium'
                          ? 'rgba(255,138,76,0.15)'
                          : dashboardPalette.brandSoft,
                    color:
                      item.severity === 'high'
                        ? '#e04f5f'
                        : item.severity === 'medium'
                          ? dashboardPalette.accentOrange
                          : dashboardPalette.brand,
                    fontWeight: 600,
                  }}
                />
                <Typography variant="caption" sx={{ color: dashboardPalette.textMuted }}>
                  {item.severity.toUpperCase()}
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ mb: 1.5, color: dashboardPalette.textPrimary }}>{item.title}</Typography>
              <Box display="flex" gap={1}>
                <Button size="small" variant="contained" sx={{ borderRadius: 2, fontWeight: 600, textTransform: 'none' }}>Resolve</Button>
                <Button size="small" variant="outlined" sx={{ borderRadius: 2, fontWeight: 600, textTransform: 'none' }}>Assign</Button>
                <Button size="small" variant="outlined" sx={{ borderRadius: 2, fontWeight: 600, textTransform: 'none' }}>View details</Button>
              </Box>
            </Paper>
          ))}
        </Box>
      </Drawer>

      <Dialog
        open={addWidgetOpen}
        onClose={() => setAddWidgetOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: dashboardPalette.panel,
            border: `1px solid ${dashboardPalette.panelBorder}`,
          },
        }}
      >
        <DialogTitle>Add Widget</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 1.5 }}>
            <InputLabel>Metric selector</InputLabel>
            <Select value={newWidgetType} label="Metric selector" onChange={(e) => setNewWidgetType(e.target.value)}>
              <MenuItem value="salesOverview">Sales overview</MenuItem>
              <MenuItem value="comparison">Revenue/orders/profit</MenuItem>
              <MenuItem value="inventoryHealth">Inventory health</MenuItem>
              <MenuItem value="supplierSnapshot">Supplier snapshot</MenuItem>
              <MenuItem value="customerEngagement">Customer engagement</MenuItem>
              <MenuItem value="geoHeatmap">Geo heatmap</MenuItem>
              <MenuItem value="quickImport">Quick import</MenuItem>
            </Select>
          </FormControl>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Chart type</InputLabel>
            <Select value={newWidgetChart} label="Chart type" onChange={(e) => setNewWidgetChart(e.target.value)}>
              <MenuItem value="line">Line</MenuItem>
              <MenuItem value="bar">Bar</MenuItem>
              <MenuItem value="area">Area</MenuItem>
              <MenuItem value="donut">Donut</MenuItem>
            </Select>
          </FormControl>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Time range</InputLabel>
            <Select value={newWidgetRange} label="Time range" onChange={(e) => setNewWidgetRange(e.target.value)}>
              <MenuItem value="7">7 days</MenuItem>
              <MenuItem value="30">30 days</MenuItem>
              <MenuItem value="90">90 days</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddWidgetOpen(false)} sx={{ borderRadius: 2, fontWeight: 600, textTransform: 'none' }}>Cancel</Button>
          <Button onClick={handleAddWidget} variant="contained" sx={{ borderRadius: 2, fontWeight: 600, textTransform: 'none' }}>Add</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default Dashboard;
