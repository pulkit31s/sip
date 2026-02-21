// src/pages/DynamicPricing/DynamicPricing.jsx
import React, { useState, useEffect } from 'react';
import { fetchPricing, addPricing } from './pricingApi';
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
  Switch,
  FormControlLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
  Slider,
  Divider,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  LocalOffer,
  AttachMoney,
  CompareArrows,
  AutoMode,
  Warning,
  CheckCircle,
  Refresh,
  Download,
  Search,
  Edit,
  Visibility,
  Timeline,
  Assessment,
  Speed,
  MonetizationOn,
  PriceChange,
  Analytics,
  Add as AddIcon,  // ✅ Fixed: Using Add as AddIcon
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
  ScatterChart,
  Scatter,
} from 'recharts';

const pricingPalette = {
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
  accentBlue: '#2aa7ff',
};

// Pricing Metric Card Component
const PricingMetricCard = ({ title, value, change, icon, color = pricingPalette.brand, subtitle }) => (
  <Card
    sx={{
      height: '100%',
      background: pricingPalette.panel,
      border: `1px solid ${pricingPalette.panelBorder}`,
      boxShadow: '0 12px 28px rgba(20, 34, 74, 0.08)',
    }}
  >
    <CardContent>
      <Box display="flex" alignItems="center" justifyContent="space-between">
        <Box>
          <Typography sx={{ color: pricingPalette.textSecondary }} gutterBottom variant="body2">
            {title}
          </Typography>
          <Typography variant="h4" component="h2" sx={{ fontWeight: 600, color }}>
            {value}
          </Typography>
          {subtitle && (
            <Typography variant="body2" sx={{ color: pricingPalette.textMuted }}>
              {subtitle}
            </Typography>
          )}
          <Box display="flex" alignItems="center" mt={1}>
            {change > 0 ? (
              <TrendingUp fontSize="small" sx={{ color: pricingPalette.accentGreen }} />
            ) : (
              <TrendingDown fontSize="small" sx={{ color: pricingPalette.accentRed }} />
            )}
            <Typography
              variant="body2"
              sx={{
                color: change > 0 ? pricingPalette.accentGreen : pricingPalette.accentRed,
                ml: 0.5,
              }}
            >
              {Math.abs(change)}%
            </Typography>
          </Box>
        </Box>
        <Box
          sx={{
            backgroundColor: `${color}1a`,
            borderRadius: '50%',
            p: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color,
          }}
        >
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

// Product Pricing Row Component
const ProductPricingRow = ({ product, onEdit, onView }) => {
  const getPriceChangeColor = (change) => {
    if (change > 0) return pricingPalette.accentGreen;
    if (change < 0) return pricingPalette.accentRed;
    return pricingPalette.textMuted;
  };

  const getCompetitiveStatusColor = (status) => {
    switch (status) {
      case 'Competitive': return pricingPalette.accentGreen;
      case 'Above Market': return pricingPalette.accentOrange;
      case 'Below Market': return pricingPalette.accentRed;
      default: return 'default';
    }
  };

  return (
    <TableRow hover>
      <TableCell>
        <Box>
          <Typography variant="subtitle2">{product.name}</Typography>
          <Typography variant="caption" sx={{ color: pricingPalette.textMuted }}>
            SKU: {product.sku}
          </Typography>
        </Box>
      </TableCell>
      <TableCell>{product.category}</TableCell>
      <TableCell align="right">
        <Typography variant="subtitle2">${product.currentPrice}</Typography>
        <Typography variant="caption" sx={{ color: pricingPalette.textMuted }}>
          Was: ${product.originalPrice}
        </Typography>
      </TableCell>
      <TableCell align="right">
        <Typography variant="subtitle2">${product.suggestedPrice}</Typography>
        <Chip
          label={`${product.priceChange > 0 ? '+' : ''}${product.priceChange}%`}
          sx={{
            mt: 0.5,
            backgroundColor: `${getPriceChangeColor(product.priceChange)}1a`,
            color: getPriceChangeColor(product.priceChange),
            fontWeight: 600,
          }}
          size="small"
        />
      </TableCell>
      <TableCell align="center">
        <Chip
          label={product.competitiveStatus}
          sx={{
            backgroundColor: `${getCompetitiveStatusColor(product.competitiveStatus)}1a`,
            color: getCompetitiveStatusColor(product.competitiveStatus),
            fontWeight: 600,
          }}
          size="small"
        />
      </TableCell>
      <TableCell align="center">
        <FormControlLabel
          control={
            <Switch
              checked={product.autoPricing}
              size="small"
              color="primary"
            />
          }
          label=""
        />
      </TableCell>
      <TableCell align="right">{product.demandScore}</TableCell>
      <TableCell>
        <IconButton onClick={() => onView(product)} size="small">
          <Visibility />
        </IconButton>
        <IconButton onClick={() => onEdit(product)} size="small">
          <Edit />
        </IconButton>
      </TableCell>
    </TableRow>
  );
};

// Price Optimization Dialog
const PriceOptimizationDialog = ({ open, onClose, product, onApply }) => {
  const [optimizedPrice, setOptimizedPrice] = useState(0);
  const [priceRange, setPriceRange] = useState([0, 100]);

  useEffect(() => {
    if (product) {
      setOptimizedPrice(product.suggestedPrice);
      setPriceRange([product.currentPrice * 0.8, product.currentPrice * 1.2]);
    }
  }, [product]);

  if (!product) return null;

  const handleApplyPrice = () => {
    onApply(product.id, optimizedPrice);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        Price Optimization - {product.name}
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>
              Current Pricing
            </Typography>
            <Box mb={2}>
              <Typography variant="body2" color="textSecondary">
                Current Price
              </Typography>
              <Typography variant="h5">
                ${product.currentPrice}
              </Typography>
            </Box>
            <Box mb={2}>
              <Typography variant="body2" color="textSecondary">
                Competitor Average
              </Typography>
              <Typography variant="h6">
                ${product.competitorAvg}
              </Typography>
            </Box>
            <Box mb={2}>
              <Typography variant="body2" color="textSecondary">
                Demand Score
              </Typography>
              <LinearProgress
                variant="determinate"
                value={product.demandScore}
                sx={{ mt: 1 }}
              />
              <Typography variant="caption">{product.demandScore}/100</Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>
              Price Optimization
            </Typography>
            <Box mb={3}>
              <Typography variant="body2" gutterBottom>
                Optimized Price: ${optimizedPrice}
              </Typography>
              <Slider
                value={optimizedPrice}
                onChange={(e, value) => setOptimizedPrice(value)}
                min={priceRange[0]}
                max={priceRange[1]}
                step={0.01}
                valueLabelDisplay="auto"
                valueLabelFormat={(value) => `$${value}`}
              />
              <Box display="flex" justifyContent="space-between" mt={1}>
                <Typography variant="caption">${priceRange[0]}</Typography>
                <Typography variant="caption">${priceRange[1]}</Typography>
              </Box>
            </Box>
            <Box mb={2}>
              <Typography variant="body2" color="textSecondary">
                Expected Revenue Impact
              </Typography>
              <Typography variant="h6" color="success.main">
                +${((optimizedPrice - product.currentPrice) * 100).toFixed(0)}
              </Typography>
            </Box>
            <Box mb={2}>
              <Typography variant="body2" color="textSecondary">
                Margin Impact
              </Typography>
              <Typography variant="h6" color="primary.main">
                +{((optimizedPrice - product.currentPrice) / product.currentPrice * 100).toFixed(1)}%
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleApplyPrice} variant="contained">
          Apply Price
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Tab Panel Component
function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`pricing-tabpanel-${index}`}
      aria-labelledby={`pricing-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

// Main Dynamic Pricing Component
function DynamicPricing() {
  const [tabValue, setTabValue] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [pricingStrategy, setPricingStrategy] = useState('competitive');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [optimizationOpen, setOptimizationOpen] = useState(false);
  const [pricingDialogOpen, setPricingDialogOpen] = useState(false);
  const [pricingDialogMode, setPricingDialogMode] = useState('add');
  const [pricingDialogData, setPricingDialogData] = useState(null);
  const [pricingDialogLoading, setPricingDialogLoading] = useState(false);

  const [pricingData, setPricingData] = useState(null);
  const [error, setError] = useState(null);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  // Fetch pricing data from backend
  const loadPricingData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchPricing();
      setPricingData(data);
    } catch (err) {
      setError('Failed to load pricing data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPricingData();
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    const draftRaw = sessionStorage.getItem('draft_pricing');
    if (!draftRaw) return;
    try {
      const draft = JSON.parse(draftRaw);
      setPricingDialogData(draft);
      setPricingDialogMode('add');
      setPricingDialogOpen(true);
    } catch (err) {
      console.error('Failed to parse pricing draft', err);
    } finally {
      sessionStorage.removeItem('draft_pricing');
    }
  }, []);

  const handleRefreshData = () => {
    loadPricingData();
  };

  const handleViewProduct = (product) => {
    setSelectedProduct(product);
    setOptimizationOpen(true);
  };

  const handleEditProduct = (product) => {
    console.log('Edit product pricing:', product);
  };

  const handleOpenPricingDialog = () => {
    setPricingDialogMode('add');
    setPricingDialogData(null);
    setPricingDialogOpen(true);
  };

  const handlePricingDialogClose = () => {
    setPricingDialogOpen(false);
    setPricingDialogData(null);
    setPricingDialogMode('add');
  };

  const handlePricingDialogSave = async (form) => {
    setPricingDialogLoading(true);
    setError(null);
    try {
      await addPricing(form);
      await loadPricingData();
      handlePricingDialogClose();
    } catch (err) {
      setError('Failed to add pricing data');
    } finally {
      setPricingDialogLoading(false);
    }
  };

  const handleApplyOptimizedPrice = async (productId, newPrice) => {
    setIsLoading(true);
    setError(null);
    try {
      // Find the product to update
      const product = pricingData.products.find(p => p.id === productId);
      if (!product) throw new Error('Product not found');
      const updatedProduct = { ...product, currentPrice: newPrice };
      await addPricing(updatedProduct);
      await loadPricingData();
    } catch (err) {
      setError('Failed to update price');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredProducts = pricingData && pricingData.products
    ? pricingData.products.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.sku.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = !categoryFilter || product.category === categoryFilter;
      return matchesSearch && matchesCategory;
    })
    : [];

  const metrics = pricingData?.metrics || {};
  const changes = pricingData?.changes || {};
  const priceHistory = pricingData?.priceHistory || [];
  const competitorAnalysis = pricingData?.competitorAnalysis || [];
  const pricingRules = pricingData?.pricingRules || [];
  const alerts = pricingData?.alerts || [];

  return (
    <Box
      sx={{
        minHeight: '100%',
        width: '100%',
        boxSizing: 'border-box',
        background: pricingPalette.bg,
        color: pricingPalette.textPrimary,
        borderRadius: 3,
        p: { xs: 2, md: 3 },
        '& .MuiTypography-root': { color: pricingPalette.textPrimary },
      }}
    >
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" gutterBottom>
          Dynamic Pricing Engine
        </Typography>
        <Box display="flex" gap={2}>
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Pricing Strategy</InputLabel>
            <Select
              value={pricingStrategy}
              onChange={(e) => setPricingStrategy(e.target.value)}
              label="Pricing Strategy"
              sx={{
                background: pricingPalette.panelSoft,
                color: pricingPalette.textPrimary,
                '& .MuiSelect-icon': { color: pricingPalette.textMuted },
                '& .MuiOutlinedInput-notchedOutline': { borderColor: pricingPalette.panelBorder },
              }}
            >
              <MenuItem value="competitive">Competitive</MenuItem>
              <MenuItem value="demand">Demand-Based</MenuItem>
              <MenuItem value="margin">Margin Optimization</MenuItem>
              <MenuItem value="penetration">Market Penetration</MenuItem>
            </Select>
          </FormControl>
          <Tooltip title="Refresh Data">
            <IconButton onClick={handleRefreshData} disabled={isLoading} sx={{ color: pricingPalette.textSecondary }}>
              <Refresh />
            </IconButton>
          </Tooltip>
          <Button
            variant="outlined"
            startIcon={<Download />}
            sx={{ color: pricingPalette.brand, borderColor: pricingPalette.brandSoft }}
          >
            Export Report
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenPricingDialog}
            sx={{ background: pricingPalette.brand }}
          >
            Add Product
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
                      : pricingPalette.brandSoft,
                  color:
                    alert.type === 'warning'
                      ? pricingPalette.accentOrange
                      : pricingPalette.brand,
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
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <PricingMetricCard
            title="Total Products"
            value={(metrics.totalProducts != null ? metrics.totalProducts : 0).toLocaleString()}
            change={changes.products != null ? changes.products : 0}
            icon={<LocalOffer />}
            color={pricingPalette.brand}
            subtitle="Under pricing management"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <PricingMetricCard
            title="Auto-Pricing Enabled"
            value={(metrics.autoPricingEnabled != null ? metrics.autoPricingEnabled : 0).toLocaleString()}
            change={changes.autoPricing != null ? changes.autoPricing : 0}
            icon={<AutoMode />}
            color={pricingPalette.accentGreen}
            subtitle="Automated pricing rules"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <PricingMetricCard
            title="Margin Improvement"
            value={`${metrics.avgMarginImprovement != null ? metrics.avgMarginImprovement : 0}%`}
            change={changes.margin != null ? changes.margin : 0}
            icon={<TrendingUp />}
            color={pricingPalette.accentBlue}
            subtitle="Average improvement"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <PricingMetricCard
            title="Revenue Increase"
            value={`${metrics.revenueIncrease != null ? metrics.revenueIncrease : 0}%`}
            change={changes.revenue != null ? changes.revenue : 0}
            icon={<MonetizationOn />}
            color={pricingPalette.accentOrange}
            subtitle="From dynamic pricing"
          />
        </Grid>
      </Grid>

      {/* Tabs Section */}
      <Paper
        sx={{
          width: '100%',
          background: pricingPalette.panel,
          border: `1px solid ${pricingPalette.panelBorder}`,
          boxShadow: '0 16px 30px rgba(20, 34, 74, 0.08)',
        }}
      >
        <Box sx={{ borderBottom: `1px solid ${pricingPalette.panelBorder}` }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            textColor="primary"
            indicatorColor="primary"
            sx={{
              '& .MuiTabs-indicator': { backgroundColor: pricingPalette.brand },
              '& .MuiTab-root': { color: pricingPalette.textSecondary, fontWeight: 600 },
              '& .Mui-selected': { color: pricingPalette.brand },
            }}
          >
            <Tab label="Product Pricing" />
            <Tab label="Price Analytics" />
            <Tab label="Competitor Analysis" />
            <Tab label="Pricing Rules" />
          </Tabs>
        </Box>

        {/* Tab 1: Product Pricing */}
        <TabPanel value={tabValue} index={0}>
          <Box mb={3} display="flex" gap={2} flexWrap="wrap">
            <TextField
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: pricingPalette.textMuted }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                minWidth: 300,
                '& .MuiInputBase-root': {
                  background: pricingPalette.panel,
                  color: pricingPalette.textPrimary,
                  borderRadius: 2,
                  boxShadow: '0 8px 20px rgba(20, 34, 74, 0.08)',
                },
              }}
            />
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel sx={{ color: pricingPalette.textSecondary }}>Category</InputLabel>
              <Select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                label="Category"
                sx={{
                  background: pricingPalette.panelSoft,
                  color: pricingPalette.textPrimary,
                  '& .MuiSelect-icon': { color: pricingPalette.textMuted },
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: pricingPalette.panelBorder },
                }}
              >
                <MenuItem value="">All Categories</MenuItem>
                <MenuItem value="Electronics">Electronics</MenuItem>
                <MenuItem value="Clothing">Clothing</MenuItem>
                <MenuItem value="Home & Garden">Home & Garden</MenuItem>
                <MenuItem value="Sports">Sports</MenuItem>
              </Select>
            </FormControl>
            <Button variant="contained" startIcon={<PriceChange />} sx={{ background: pricingPalette.brand }}>
              Bulk Price Update
            </Button>
          </Box>

          <TableContainer
            component={Paper}
            sx={{
              background: pricingPalette.panel,
              border: `1px solid ${pricingPalette.panelBorder}`,
              boxShadow: '0 12px 28px rgba(20, 34, 74, 0.08)',
              '& .MuiTableCell-body': { color: pricingPalette.textPrimary },
              '& .MuiTableRow-root:hover': { backgroundColor: pricingPalette.panelSoft },
            }}
          >
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ color: pricingPalette.textSecondary }}>Product</TableCell>
                  <TableCell sx={{ color: pricingPalette.textSecondary }}>Category</TableCell>
                  <TableCell align="right" sx={{ color: pricingPalette.textSecondary }}>Current Price</TableCell>
                  <TableCell align="right" sx={{ color: pricingPalette.textSecondary }}>Suggested Price</TableCell>
                  <TableCell align="center" sx={{ color: pricingPalette.textSecondary }}>Competitive Status</TableCell>
                  <TableCell align="center" sx={{ color: pricingPalette.textSecondary }}>Auto-Pricing</TableCell>
                  <TableCell align="right" sx={{ color: pricingPalette.textSecondary }}>Demand Score</TableCell>
                  <TableCell sx={{ color: pricingPalette.textSecondary }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredProducts.map((product) => (
                  <ProductPricingRow
                    key={product.id}
                    product={product}
                    onEdit={handleEditProduct}
                    onView={handleViewProduct}
                  />
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        {/* Tab 2: Price Analytics */}
        <TabPanel value={tabValue} index={1}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom sx={{ color: pricingPalette.brand }}>
                Price Performance Trends
              </Typography>
              <ResponsiveContainer width="100%" height={400}>
                <ComposedChart data={priceHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#edf0f7" />
                  <XAxis dataKey="date" stroke={pricingPalette.textMuted} />
                  <YAxis yAxisId="left" stroke={pricingPalette.textMuted} />
                  <YAxis yAxisId="right" orientation="right" stroke={pricingPalette.textMuted} />
                  <RechartsTooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="margin" fill={pricingPalette.accentGreen} name="Margin %" />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="avgPrice"
                    stroke={pricingPalette.brand}
                    strokeWidth={2}
                    name="Avg Price"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="competitorPrice"
                    stroke={pricingPalette.accentOrange}
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="Competitor Avg"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Tab 3: Competitor Analysis */}
        <TabPanel value={tabValue} index={2}>
          <Typography variant="h6" gutterBottom sx={{ color: pricingPalette.brand }}>
            Competitor Price Comparison
          </Typography>
          <TableContainer
            component={Paper}
            sx={{
              background: pricingPalette.panel,
              border: `1px solid ${pricingPalette.panelBorder}`,
              boxShadow: '0 12px 28px rgba(20, 34, 74, 0.08)',
              '& .MuiTableCell-body': { color: pricingPalette.textPrimary },
            }}
          >
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ color: pricingPalette.textSecondary }}>Competitor</TableCell>
                  <TableCell align="right" sx={{ color: pricingPalette.textSecondary }}>Average Price</TableCell>
                  <TableCell align="center" sx={{ color: pricingPalette.textSecondary }}>Price Gap</TableCell>
                  <TableCell align="center" sx={{ color: pricingPalette.textSecondary }}>Market Share</TableCell>
                  <TableCell align="center" sx={{ color: pricingPalette.textSecondary }}>Competitive Position</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {competitorAnalysis.map((competitor, index) => (
                  <TableRow key={index}>
                    <TableCell>{competitor.competitor}</TableCell>
                    <TableCell align="right">${competitor.avgPrice}</TableCell>
                    <TableCell align="center">
                      <Chip
                        label={`${competitor.priceGap > 0 ? '+' : ''}${competitor.priceGap}%`}
                        sx={{
                          backgroundColor: competitor.priceGap > 0 ? 'rgba(42,193,126,0.15)' : 'rgba(224,79,95,0.15)',
                          color: competitor.priceGap > 0 ? pricingPalette.accentGreen : pricingPalette.accentRed,
                          fontWeight: 600,
                        }}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">{competitor.marketShare}%</TableCell>
                    <TableCell align="center">
                      <LinearProgress
                        variant="determinate"
                        value={competitor.marketShare}
                        sx={{ width: 100 }}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        {/* Tab 4: Pricing Rules */}
        <TabPanel value={tabValue} index={3}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h6" sx={{ color: pricingPalette.brand }}>
              Active Pricing Rules
            </Typography>
            <Button variant="contained" startIcon={<AddIcon />} sx={{ background: pricingPalette.brand }}>
              Create Rule
            </Button>
          </Box>

          <Grid container spacing={3}>
            {pricingRules.map((rule) => (
              <Grid item xs={12} md={6} key={rule.id}>
                <Card
                  sx={{
                    background: pricingPalette.panel,
                    border: `1px solid ${pricingPalette.panelBorder}`,
                    boxShadow: '0 12px 28px rgba(20, 34, 74, 0.08)',
                  }}
                >
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                      <Typography variant="h6">{rule.name}</Typography>
                      <Chip
                        label={rule.status}
                        sx={{
                          backgroundColor: rule.status === 'Active' ? 'rgba(42,193,126,0.15)' : pricingPalette.panelSoft,
                          color: rule.status === 'Active' ? pricingPalette.accentGreen : pricingPalette.textSecondary,
                          fontWeight: 600,
                        }}
                        size="small"
                      />
                    </Box>
                    <Typography variant="body2" sx={{ color: pricingPalette.textSecondary }} mb={2}>
                      {rule.description}
                    </Typography>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Typography variant="caption">
                        {rule.productsAffected} products affected
                      </Typography>
                      <Box>
                        <IconButton size="small">
                          <Edit />
                        </IconButton>
                        <IconButton size="small">
                          <Visibility />
                        </IconButton>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </TabPanel>
      </Paper>

      {/* Price Optimization Dialog */}
      <PriceOptimizationDialog
        open={optimizationOpen}
        onClose={() => setOptimizationOpen(false)}
        product={selectedProduct}
        onApply={handleApplyOptimizedPrice}
      />

      <PricingDialog
        open={pricingDialogOpen}
        onClose={handlePricingDialogClose}
        onSave={handlePricingDialogSave}
        initialData={pricingDialogData}
        loading={pricingDialogLoading}
        mode={pricingDialogMode}
      />
    </Box>
  );
}

function PricingDialog({ open, onClose, onSave, initialData, loading, mode }) {
  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: '',
    currentPrice: '',
    suggestedPrice: '',
    priceChange: '',
    competitiveStatus: 'Competitive',
    autoPricing: false,
    demandScore: '',
    competitorAvg: '',
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        name: '',
        sku: '',
        category: '',
        currentPrice: '',
        suggestedPrice: '',
        priceChange: '',
        competitiveStatus: 'Competitive',
        autoPricing: false,
        demandScore: '',
        competitorAvg: '',
        ...initialData,
      });
    } else {
      setForm({
        name: '',
        sku: '',
        category: '',
        currentPrice: '',
        suggestedPrice: '',
        priceChange: '',
        competitiveStatus: 'Competitive',
        autoPricing: false,
        demandScore: '',
        competitorAvg: '',
      });
    }
  }, [initialData, open]);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleToggle = (event) => {
    setForm((prev) => ({ ...prev, autoPricing: event.target.checked }));
  };

  const handleSave = () => {
    onSave(form);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{mode === 'edit' ? 'Edit Pricing' : 'Add Pricing'}</DialogTitle>
      <DialogContent>
        <TextField label="Product Name" value={form.name} onChange={handleChange('name')} fullWidth margin="normal" />
        <TextField label="SKU" value={form.sku} onChange={handleChange('sku')} fullWidth margin="normal" />
        <TextField label="Category" value={form.category} onChange={handleChange('category')} fullWidth margin="normal" />
        <TextField label="Current Price" value={form.currentPrice} onChange={handleChange('currentPrice')} type="number" fullWidth margin="normal" />
        <TextField label="Suggested Price" value={form.suggestedPrice} onChange={handleChange('suggestedPrice')} type="number" fullWidth margin="normal" />
        <TextField label="Price Change (%)" value={form.priceChange} onChange={handleChange('priceChange')} type="number" fullWidth margin="normal" />
        <FormControl fullWidth margin="normal">
          <InputLabel>Competitive Status</InputLabel>
          <Select value={form.competitiveStatus} onChange={handleChange('competitiveStatus')} label="Competitive Status">
            <MenuItem value="Competitive">Competitive</MenuItem>
            <MenuItem value="Above Market">Above Market</MenuItem>
            <MenuItem value="Below Market">Below Market</MenuItem>
          </Select>
        </FormControl>
        <FormControlLabel
          control={<Switch checked={form.autoPricing} onChange={handleToggle} />}
          label="Auto Pricing"
          sx={{ mt: 1 }}
        />
        <TextField label="Demand Score" value={form.demandScore} onChange={handleChange('demandScore')} type="number" fullWidth margin="normal" />
        <TextField label="Competitor Avg" value={form.competitorAvg} onChange={handleChange('competitorAvg')} type="number" fullWidth margin="normal" />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSave} variant="contained" disabled={loading}>
          {mode === 'edit' ? 'Save' : 'Add'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default DynamicPricing;
