// src/pages/DemandAnalysis/DemandAnalysis.jsx
import React, { useState, useEffect } from 'react';
import { fetchDemand, addDemand, updateDemand, deleteDemand } from './demandApi';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  LinearProgress,
  Tabs,
  Tab,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Analytics,
  ShowChart,
  Warning,
  CheckCircle,
  Info,
  Refresh,
  Download,
  FilterList,
  CalendarToday,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  ComposedChart,
  Legend,
} from 'recharts';

const demandPalette = {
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
  accentRed: '#e04f5f',
};

// TabPanel helper for MUI Tabs
function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

// Add/Edit Dialog for Product Forecasts
function AddEditForecastDialog({ open, onClose, onSave, initialData, loading, mode }) {
  const [form, setForm] = useState({
    name: '',
    category: '',
    currentDemand: '',
    forecastedDemand: '',
    accuracy: '',
    trend: 'up',
  });

  useEffect(() => {
    if (initialData) {
      setForm({ ...initialData });
    } else {
      setForm({
        name: '',
        category: '',
        currentDemand: '',
        forecastedDemand: '',
        accuracy: '',
        trend: 'up',
      });
    }
  }, [initialData, open]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSave = () => {
    onSave(form);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{mode === 'edit' ? 'Edit Product Forecast' : 'Add Product Forecast'}</DialogTitle>
      <DialogContent>
        <TextField label="Product Name" value={form.name} onChange={handleChange('name')} fullWidth margin="normal" />
        <TextField label="Category" value={form.category} onChange={handleChange('category')} fullWidth margin="normal" />
        <TextField label="Current Demand" value={form.currentDemand} onChange={handleChange('currentDemand')} type="number" fullWidth margin="normal" />
        <TextField label="Forecasted Demand" value={form.forecastedDemand} onChange={handleChange('forecastedDemand')} type="number" fullWidth margin="normal" />
        <TextField label="Accuracy (%)" value={form.accuracy} onChange={handleChange('accuracy')} type="number" fullWidth margin="normal" />
        <FormControl fullWidth margin="normal">
          <InputLabel>Trend</InputLabel>
          <Select value={form.trend} onChange={handleChange('trend')} label="Trend">
            <MenuItem value="up">Up</MenuItem>
            <MenuItem value="down">Down</MenuItem>
            <MenuItem value="flat">Flat</MenuItem>
          </Select>
        </FormControl>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSave} variant="contained" disabled={loading}>{mode === 'edit' ? 'Save' : 'Add'}</Button>
      </DialogActions>
    </Dialog>
  );
}
// ...existing code...

function DemandAnalysis() {
  const [tabValue, setTabValue] = useState(0);
  const [timeRange, setTimeRange] = useState('30');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [demandData, setDemandData] = useState(null);
  const [error, setError] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [dialogLoading, setDialogLoading] = useState(false);
  const [dialogMode, setDialogMode] = useState('add');

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  // Fetch demand data from backend
  const loadDemandData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchDemand();
      setDemandData(data);
    } catch (err) {
      setError('Failed to load demand data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDemandData();
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    const draftRaw = sessionStorage.getItem('draft_demand');
    if (!draftRaw) return;
    try {
      const draft = JSON.parse(draftRaw);
      setEditData(draft);
      setDialogMode('add');
      setDialogOpen(true);
    } catch (err) {
      console.error('Failed to parse demand draft', err);
    } finally {
      sessionStorage.removeItem('draft_demand');
    }
  }, []);

  const handleRefreshData = () => {
    loadDemandData();
  };

  const handleAdd = () => {
    setEditData(null);
    setDialogMode('add');
    setDialogOpen(true);
  };


  const handleEdit = (product) => {
    setEditData(product);
    setDialogMode('edit');
    setDialogOpen(true);
  };

  const handleDelete = async (id) => {
    setDialogLoading(true);
    setError(null);
    try {
      await deleteDemand(id);
      await loadDemandData();
    } catch (err) {
      setError('Failed to delete demand data');
    } finally {
      setDialogLoading(false);
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setEditData(null);
    setDialogMode('add');
  };

  const handleDialogSave = async (form) => {
    setDialogLoading(true);
    setError(null);
    try {
      if (dialogMode === 'edit' && editData && (editData._id || editData.id)) {
        await updateDemand(editData._id || editData.id, form);
      } else {
        await addDemand(form);
      }
      setDialogOpen(false);
      setEditData(null);
      setDialogMode('add');
      await loadDemandData();
    } catch (err) {
      setError('Failed to save demand data');
    } finally {
      setDialogLoading(false);
    }
  };

  const filteredProducts = demandData && demandData.productForecasts
    ? demandData.productForecasts.filter(product =>
      !categoryFilter || product.category === categoryFilter
    )
    : [];

  const metrics = demandData?.metrics || {};
  const changes = demandData?.changes || {};
  const forecastData = demandData?.forecastData || [];
  const seasonalTrends = demandData?.seasonalTrends || [];
  const alerts = demandData?.alerts || [];

  return (
    <Box
      sx={{
        minHeight: '100%',
        width: '100%',
        boxSizing: 'border-box',
        background: demandPalette.bg,
        color: demandPalette.textPrimary,
        borderRadius: 3,
        p: { xs: 2, md: 3 },
        '& .MuiTypography-root': { color: demandPalette.textPrimary },
      }}
    >
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" gutterBottom>
          Demand Analysis & Forecasting
        </Typography>
        <Box display="flex" gap={2}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Time Range</InputLabel>
            <Select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              label="Time Range"
              sx={{
                background: demandPalette.panelSoft,
                color: demandPalette.textPrimary,
                '& .MuiSelect-icon': { color: demandPalette.textMuted },
                '& .MuiOutlinedInput-notchedOutline': { borderColor: demandPalette.panelBorder },
              }}
            >
              <MenuItem value="7">7 Days</MenuItem>
              <MenuItem value="30">30 Days</MenuItem>
              <MenuItem value="90">90 Days</MenuItem>
              <MenuItem value="365">1 Year</MenuItem>
            </Select>
          </FormControl>
          <Tooltip title="Refresh Data">
            <IconButton onClick={handleRefreshData} disabled={isLoading} sx={{ color: demandPalette.textSecondary }}>
              <Refresh />
            </IconButton>
          </Tooltip>
          <Button
            variant="outlined"
            startIcon={<Download />}
            sx={{ color: demandPalette.brand, borderColor: demandPalette.brandSoft }}
          >
            Export
          </Button>
          <Button variant="contained" onClick={handleAdd} sx={{ background: demandPalette.brand }}>
            Add Product Forecast
          </Button>
        </Box>
      </Box>

      {/* Error Message */}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {/* Loading Indicator */}
      {isLoading && <LinearProgress sx={{ mb: 2 }} />}

      {/* Alerts Section */}
      <Box mb={3}>
        {alerts.map((alert, index) => (
          <Alert
            key={index}
            severity={alert.type}
            action={
              <Chip
                label={alert.action}
                size="small"
                clickable
                sx={{
                  background:
                    alert.type === 'warning'
                      ? 'rgba(255,138,76,0.15)'
                      : demandPalette.brandSoft,
                  color:
                    alert.type === 'warning'
                      ? demandPalette.accentOrange
                      : demandPalette.brand,
                  fontWeight: 600,
                }}
              />
            }
            sx={{ mb: 1 }}
          >
            {alert.message}
          </Alert>
        ))}
      </Box>

      {/* Metrics Cards */}
      {/* ...existing code... */}

      {/* Tabs Section */}
      <Paper
        sx={{
          width: '100%',
          background: demandPalette.panel,
          border: `1px solid ${demandPalette.panelBorder}`,
          boxShadow: '0 16px 30px rgba(20, 34, 74, 0.08)',
        }}
      >
        <Box sx={{ borderBottom: `1px solid ${demandPalette.panelBorder}` }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            textColor="primary"
            indicatorColor="primary"
            sx={{
              '& .MuiTabs-indicator': { backgroundColor: demandPalette.brand },
              '& .MuiTab-root': { color: demandPalette.textSecondary, fontWeight: 600 },
              '& .Mui-selected': { color: demandPalette.brand },
            }}
          >
            <Tab label="Demand Forecast" />
            <Tab label="Product Analysis" />
            <Tab label="Seasonal Trends" />
            <Tab label="ML Models" />
          </Tabs>
        </Box>

        {/* Tab 1: Demand Forecast */}
        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom sx={{ color: demandPalette.brand }}>
                Demand Forecast vs Actual
              </Typography>
              <ResponsiveContainer width="100%" height={400}>
                <ComposedChart data={forecastData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#edf0f7" />
                  <XAxis dataKey="month" stroke={demandPalette.textMuted} />
                  <YAxis stroke={demandPalette.textMuted} />
                  <RechartsTooltip />
                  <Legend />
                  <Bar dataKey="actual" fill={demandPalette.brand} name="Actual Demand" />
                  <Line
                    type="monotone"
                    dataKey="forecast"
                    stroke={demandPalette.accentOrange}
                    strokeWidth={3}
                    name="Forecasted Demand"
                  />
                  <Area
                    type="monotone"
                    dataKey="confidence"
                    fill={demandPalette.brandSoft}
                    fillOpacity={0.3}
                    name="Confidence Level"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Tab 2: Product Analysis */}
        <TabPanel value={tabValue} index={1}>
          <Box mb={2} display="flex" gap={2}>
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel>Filter by Category</InputLabel>
              <Select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                label="Filter by Category"
                sx={{
                  background: demandPalette.panelSoft,
                  color: demandPalette.textPrimary,
                  '& .MuiSelect-icon': { color: demandPalette.textMuted },
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: demandPalette.panelBorder },
                }}
              >
                <MenuItem value="">All Categories</MenuItem>
                <MenuItem value="Electronics">Electronics</MenuItem>
                <MenuItem value="Clothing">Clothing</MenuItem>
                <MenuItem value="Home & Garden">Home & Garden</MenuItem>
                <MenuItem value="Sports">Sports</MenuItem>
              </Select>
            </FormControl>
          </Box>
          <TableContainer
            component={Paper}
            sx={{
              background: demandPalette.panel,
              border: `1px solid ${demandPalette.panelBorder}`,
              boxShadow: '0 12px 28px rgba(20, 34, 74, 0.08)',
              '& .MuiTableCell-body': { color: demandPalette.textPrimary },
              '& .MuiTableRow-root:hover': { backgroundColor: demandPalette.panelSoft },
            }}
          >
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ color: demandPalette.textSecondary }}>Product Name</TableCell>
                  <TableCell sx={{ color: demandPalette.textSecondary }}>Category</TableCell>
                  <TableCell align="right" sx={{ color: demandPalette.textSecondary }}>Current Demand</TableCell>
                  <TableCell align="right" sx={{ color: demandPalette.textSecondary }}>Forecasted Demand</TableCell>
                  <TableCell align="center" sx={{ color: demandPalette.textSecondary }}>Accuracy</TableCell>
                  <TableCell align="center" sx={{ color: demandPalette.textSecondary }}>Trend</TableCell>
                  <TableCell align="center" sx={{ color: demandPalette.textSecondary }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredProducts.map((product) => (
                  <TableRow hover key={product._id || product.id}>
                    <TableCell>{product.name}</TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell align="right">{product.currentDemand?.toLocaleString?.() ?? product.currentDemand}</TableCell>
                    <TableCell align="right">{product.forecastedDemand?.toLocaleString?.() ?? product.forecastedDemand}</TableCell>
                    <TableCell align="center">
                      <Chip
                        label={`${product.accuracy}%`}
                        sx={{
                          backgroundColor:
                            product.accuracy >= 90
                              ? 'rgba(42,193,126,0.15)'
                              : product.accuracy >= 75
                                ? 'rgba(255,138,76,0.15)'
                                : 'rgba(224,79,95,0.15)',
                          color:
                            product.accuracy >= 90
                              ? demandPalette.accentGreen
                              : product.accuracy >= 75
                                ? demandPalette.accentOrange
                                : demandPalette.accentRed,
                          fontWeight: 600,
                        }}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      {product.trend === 'up' ? (
                        <TrendingUp color="success" />
                      ) : product.trend === 'down' ? (
                        <TrendingDown color="error" />
                      ) : (
                        <div>-</div>
                      )}
                    </TableCell>
                    <TableCell align="center">
                      <Button size="small" onClick={() => handleEdit(product)} sx={{ color: demandPalette.brand }}>
                        Edit
                      </Button>
                      <Button size="small" onClick={() => handleDelete(product._id || product.id)} sx={{ color: demandPalette.accentRed }}>
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        {/* Tab 3: Seasonal Trends */}
        <TabPanel value={tabValue} index={2}>
          <Typography variant="h6" gutterBottom sx={{ color: demandPalette.brand }}>
            Seasonal Demand Patterns by Category
          </Typography>
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={seasonalTrends}>
              <CartesianGrid strokeDasharray="3 3" stroke="#edf0f7" />
              <XAxis dataKey="period" stroke={demandPalette.textMuted} />
              <YAxis stroke={demandPalette.textMuted} />
              <RechartsTooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey="electronics"
                stackId="1"
                stroke={demandPalette.brand}
                fill={demandPalette.brand}
                name="Electronics"
              />
              <Area
                type="monotone"
                dataKey="clothing"
                stackId="1"
                stroke={demandPalette.accentOrange}
                fill={demandPalette.accentOrange}
                name="Clothing"
              />
              <Area
                type="monotone"
                dataKey="homeGarden"
                stackId="1"
                stroke={demandPalette.accentGreen}
                fill={demandPalette.accentGreen}
                name="Home & Garden"
              />
              <Area
                type="monotone"
                dataKey="sports"
                stackId="1"
                stroke={demandPalette.accentRed}
                fill={demandPalette.accentRed}
                name="Sports"
              />
            </AreaChart>
          </ResponsiveContainer>
        </TabPanel>

        {/* Tab 4: ML Models */}
        <TabPanel value={tabValue} index={3}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card
                sx={{
                  background: demandPalette.panel,
                  border: `1px solid ${demandPalette.panelBorder}`,
                  boxShadow: '0 12px 28px rgba(20, 34, 74, 0.08)',
                }}
              >
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ color: demandPalette.brand }}>
                    Active ML Models
                  </Typography>
                  <Box mb={2}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="body2">ARIMA Time Series</Typography>
                      <Chip
                        label="Active"
                        size="small"
                        sx={{ background: 'rgba(42,193,126,0.15)', color: demandPalette.accentGreen, fontWeight: 600 }}
                      />
                    </Box>
                    <LinearProgress variant="determinate" value={87} />
                    <Typography variant="caption" color="textSecondary">
                      Accuracy: 87%
                    </Typography>
                  </Box>

                  <Box mb={2}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="body2">Neural Network (LSTM)</Typography>
                      <Chip
                        label="Training"
                        size="small"
                        sx={{ background: 'rgba(255,138,76,0.15)', color: demandPalette.accentOrange, fontWeight: 600 }}
                      />
                    </Box>
                    <LinearProgress variant="determinate" value={92} />
                    <Typography variant="caption" color="textSecondary">
                      Accuracy: 92%
                    </Typography>
                  </Box>

                  <Box mb={2}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="body2">Random Forest</Typography>
                      <Chip
                        label="Active"
                        size="small"
                        sx={{ background: 'rgba(42,193,126,0.15)', color: demandPalette.accentGreen, fontWeight: 600 }}
                      />
                    </Box>
                    <LinearProgress variant="determinate" value={84} />
                    <Typography variant="caption" color="textSecondary">
                      Accuracy: 84%
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card
                sx={{
                  background: demandPalette.panel,
                  border: `1px solid ${demandPalette.panelBorder}`,
                  boxShadow: '0 12px 28px rgba(20, 34, 74, 0.08)',
                }}
              >
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ color: demandPalette.brand }}>
                    Model Performance Metrics
                  </Typography>
                  <Box mb={2}>
                    <Typography variant="body2" color="textSecondary">
                      Mean Absolute Error (MAE)
                    </Typography>
                    <Typography variant="h6">
                      2.3%
                    </Typography>
                  </Box>

                  <Box mb={2}>
                    <Typography variant="body2" color="textSecondary">
                      Root Mean Square Error (RMSE)
                    </Typography>
                    <Typography variant="h6">
                      3.1%
                    </Typography>
                  </Box>

                  <Box mb={2}>
                    <Typography variant="body2" color="textSecondary">
                      Mean Absolute Percentage Error (MAPE)
                    </Typography>
                    <Typography variant="h6">
                      12.5%
                    </Typography>
                  </Box>

                  <Button
                    variant="outlined"
                    fullWidth
                    sx={{ mt: 2, color: demandPalette.brand, borderColor: demandPalette.brandSoft }}
                  >
                    Retrain Models
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>
      </Paper>

      {/* Add/Edit Dialog */}
      <AddEditForecastDialog
        open={dialogOpen}
        onClose={handleDialogClose}
        onSave={handleDialogSave}
        initialData={editData}
        loading={dialogLoading}
        mode={dialogMode}
      />
    </Box>
  );
}

export default DemandAnalysis;
