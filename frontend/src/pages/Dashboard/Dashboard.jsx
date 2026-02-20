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
} from '@mui/material';
import {
  Warning,
  Search,
  NotificationsNone,
  Settings,
  ArrowUpward,
  ArrowDownward,
} from '@mui/icons-material';
import {
  Line,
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
  panelBorder: '#e6e9f2',
  textPrimary: '#1b1f3b',
  textSecondary: '#6b7394',
  textMuted: '#9aa3bd',
  brand: '#2d5bff',
  brandSoft: '#e9efff',
  accentGreen: '#2ac17e',
  accentOrange: '#ff8a4c',
  accentPurple: '#6d6bff',
};

const MetricCard = ({ title, value, change, trend, color, progress }) => (
  <Card
    sx={{
      height: '100%',
      background: dashboardPalette.panel,
      border: `1px solid ${dashboardPalette.panelBorder}`,
      color: dashboardPalette.textPrimary,
      boxShadow: '0 12px 28px rgba(20, 34, 74, 0.08)',
    }}
  >
    <CardContent>
      <Typography variant="body2" sx={{ color: dashboardPalette.textSecondary }}>
        {title}
      </Typography>
      <Typography variant="h4" sx={{ mt: 1, fontWeight: 600 }}>
        {value}
      </Typography>
      <Box display="flex" alignItems="center" gap={1} mt={1}>
        {change >= 0 ? (
          <ArrowUpward fontSize="small" sx={{ color }} />
        ) : (
          <ArrowDownward fontSize="small" sx={{ color }} />
        )}
        <Typography variant="body2" sx={{ color, fontWeight: 600 }}>
          {trend}
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={progress}
        sx={{
          mt: 2,
          height: 6,
          borderRadius: 99,
          backgroundColor: '#edf0f7',
          '& .MuiLinearProgress-bar': {
            backgroundColor: color,
          },
        }}
      />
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
  const [dashboardData, setDashboardData] = useState({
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

  useEffect(() => {
    // Simulate real-time data updates
    const interval = setInterval(() => {
      setDashboardData(prev => ({
        ...prev,
        metrics: {
          ...prev.metrics,
          totalRevenue: prev.metrics.totalRevenue + Math.random() * 1000 - 500,
        },
      }));
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const { metrics, salesData, categoryData, alerts, kpis } = dashboardData;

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
        minHeight: '100%',
        color: dashboardPalette.textPrimary,
        background: dashboardPalette.bg,
        borderRadius: 3,
        p: { xs: 2, md: 3 },
      }}
    >
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h5">Supply Chain Dashboard</Typography>
          <Typography variant="body2" sx={{ color: dashboardPalette.textSecondary, mt: 0.5 }}>
            Monitor enterprise operations in real time
          </Typography>
        </Box>
        <Box display="flex" alignItems="center" gap={1.5}>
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
          <IconButton sx={{ color: dashboardPalette.textSecondary }}>
            <NotificationsNone />
          </IconButton>
          <IconButton sx={{ color: dashboardPalette.textSecondary }}>
            <Settings />
          </IconButton>
        </Box>
      </Box>

      {/* Quick Text Import */}
      <Paper
        sx={{
          p: 3,
          mb: 3,
          background: dashboardPalette.panel,
          border: `1px solid ${dashboardPalette.panelBorder}`,
          color: dashboardPalette.textPrimary,
          boxShadow: '0 16px 30px rgba(20, 34, 74, 0.08)',
        }}
      >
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
                sx={{ borderColor: dashboardPalette.brand, color: dashboardPalette.brand }}
              >
                Convert
              </Button>
              <Button
                variant="contained"
                onClick={handleSendToForm}
                disabled={!parsedData}
                sx={{ backgroundColor: dashboardPalette.brand }}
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
            <Typography variant="caption" sx={{ mt: 1, display: 'block', color: dashboardPalette.textMuted }}>
              Supported format: one key:value per line. Example keys depend on the selected schema.
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* Metrics Cards */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Revenue"
            value={metrics.totalRevenue}
            change={metrics.revenueChange}
            trend={metrics.revenueTrend}
            color={dashboardPalette.brand}
            progress={metrics.revenueProgress}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Inventory Turnover"
            value={metrics.inventoryTurnover}
            change={metrics.inventoryChange}
            trend={metrics.inventoryTrend}
            color={dashboardPalette.accentOrange}
            progress={metrics.inventoryProgress}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Supplier Performance"
            value={metrics.supplierPerformance}
            change={metrics.supplierChange}
            trend={metrics.supplierTrend}
            color={dashboardPalette.accentGreen}
            progress={metrics.supplierProgress}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Customer Satisfaction"
            value={metrics.customerSatisfaction}
            change={metrics.customerChange}
            trend={metrics.customerTrend}
            color={dashboardPalette.accentPurple}
            progress={metrics.customerProgress}
          />
        </Grid>
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper
            sx={{
              p: 3,
              height: 360,
              background: dashboardPalette.panel,
              border: `1px solid ${dashboardPalette.panelBorder}`,
              color: dashboardPalette.textPrimary,
              boxShadow: '0 16px 30px rgba(20, 34, 74, 0.08)',
            }}
          >
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Box>
                <Typography variant="h6">Sales vs Forecast</Typography>
                <Typography variant="body2" sx={{ color: dashboardPalette.textSecondary }}>
                  Projected vs actual performance (last 30 days)
                </Typography>
              </Box>
              <Box display="flex" gap={2} sx={{ color: dashboardPalette.textSecondary }}>
                <Box display="flex" alignItems="center" gap={1}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: dashboardPalette.brand }} />
                  <Typography variant="caption">Actual</Typography>
                </Box>
                <Box display="flex" alignItems="center" gap={1}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: dashboardPalette.textMuted }} />
                  <Typography variant="caption">Forecast</Typography>
                </Box>
              </Box>
            </Box>
            <ResponsiveContainer width="100%" height="80%">
              <AreaChart data={salesData}>
                <defs>
                  <linearGradient id="actualFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={dashboardPalette.brand} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={dashboardPalette.brand} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#edf0f7" />
                <XAxis dataKey="week" stroke={dashboardPalette.textMuted} tick={{ fontSize: 12 }} />
                <YAxis stroke={dashboardPalette.textMuted} tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ background: dashboardPalette.panel, border: `1px solid ${dashboardPalette.panelBorder}` }}
                />
                <Area type="monotone" dataKey="actual" stroke={dashboardPalette.brand} fill="url(#actualFill)" strokeWidth={2} />
                <Line
                  type="monotone"
                  dataKey="forecast"
                  stroke={dashboardPalette.textMuted}
                  strokeDasharray="4 4"
                  strokeWidth={2}
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper
            sx={{
              p: 3,
              height: 360,
              background: dashboardPalette.panel,
              border: `1px solid ${dashboardPalette.panelBorder}`,
              color: dashboardPalette.textPrimary,
              boxShadow: '0 16px 30px rgba(20, 34, 74, 0.08)',
            }}
          >
            <Typography variant="h6" gutterBottom>
              Sales by Category
            </Typography>
            <Typography variant="body2" sx={{ color: dashboardPalette.textSecondary, mb: 2 }}>
              Distribution across core sectors
            </Typography>
            <ResponsiveContainer width="100%" height="70%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={95}
                  dataKey="value"
                  paddingAngle={3}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <Box display="flex" justifyContent="space-between" mt={2}>
              {categoryData.map((entry) => (
                <Box key={entry.name} display="flex" alignItems="center" gap={1}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: entry.color }} />
                  <Typography variant="caption" sx={{ color: dashboardPalette.textSecondary }}>
                    {entry.name}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Alerts + KPIs */}
      <Grid container spacing={3} mt={2}>
        <Grid item xs={12} md={7}>
          <Paper
            sx={{
              p: 3,
              background: dashboardPalette.panel,
              border: `1px solid ${dashboardPalette.panelBorder}`,
              color: dashboardPalette.textPrimary,
              boxShadow: '0 16px 30px rgba(20, 34, 74, 0.08)',
            }}
          >
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6">Critical Alerts</Typography>
              <Chip
                label="View All Alerts"
                size="small"
                sx={{ bgcolor: dashboardPalette.brandSoft, color: dashboardPalette.brand, fontWeight: 600 }}
              />
            </Box>
            {alerts.map((alert) => (
              <AlertItem key={alert.title} {...alert} />
            ))}
          </Paper>
        </Grid>
        <Grid item xs={12} md={5}>
          <Paper
            sx={{
              p: 3,
              background: dashboardPalette.panel,
              border: `1px solid ${dashboardPalette.panelBorder}`,
              color: dashboardPalette.textPrimary,
              boxShadow: '0 16px 30px rgba(20, 34, 74, 0.08)',
            }}
          >
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6">Key Performance Indicators</Typography>
              <Chip
                label="Current Quarter"
                size="small"
                sx={{ bgcolor: dashboardPalette.panelSoft, color: dashboardPalette.textSecondary, fontWeight: 600 }}
              />
            </Box>
            {kpis.map((kpi) => (
              <KpiRow key={kpi.label} {...kpi} />
            ))}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default Dashboard;
