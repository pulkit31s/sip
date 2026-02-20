// src/pages/InventoryManagement/InventoryManagement.js
import React, { useState, useEffect } from 'react';
import { fetchInventory, addInventory, updateInventory, deleteInventory } from './inventoryApi';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  TextField,
  InputAdornment,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  LinearProgress,
} from '@mui/material';
import {
  Search,
  Add,
  Edit,
  Delete,
  Warning,
  CheckCircle,
  Error,
  FilterList,
  GetApp,
  NotificationsNone,
} from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';

const inventoryPalette = {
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
  accentDark: '#101622',
};

const InventoryItem = ({ item, onEdit, onDelete }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'In Stock': return inventoryPalette.accentGreen;
      case 'Low Stock': return inventoryPalette.accentOrange;
      case 'Out of Stock': return inventoryPalette.accentRed;
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'In Stock': return <CheckCircle />;
      case 'Low Stock': return <Warning />;
      case 'Out of Stock': return <Error />;
      default: return null;
    }
  };

  return (
    <TableRow hover>
      <TableCell>{item.sku}</TableCell>
      <TableCell>{item.name}</TableCell>
      <TableCell>{item.category}</TableCell>
      <TableCell align="right">{item.quantity}</TableCell>
      <TableCell align="right">${item.unitPrice}</TableCell>
      <TableCell align="right">${(item.quantity * item.unitPrice).toLocaleString()}</TableCell>
      <TableCell>
        <Chip
          icon={getStatusIcon(item.status)}
          label={item.status}
          sx={{
            backgroundColor: `${getStatusColor(item.status)}1a`,
            color: getStatusColor(item.status),
            fontWeight: 600,
          }}
          size="small"
        />
      </TableCell>
      <TableCell>{item.location}</TableCell>
      <TableCell>
        <IconButton onClick={() => onEdit(item)} size="small" sx={{ color: inventoryPalette.textMuted }}>
          <Edit />
        </IconButton>
        <IconButton onClick={() => onDelete(item.id)} size="small" sx={{ color: inventoryPalette.accentRed }}>
          <Delete />
        </IconButton>
      </TableCell>
    </TableRow>
  );
};

const AddEditDialog = ({ open, onClose, item, onSave, mode }) => {
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    category: '',
    quantity: 0,
    unitPrice: 0,
    reorderPoint: 0,
    location: '',
    supplier: '',
  });

  useEffect(() => {
    if (item) {
      setFormData(item);
    } else {
      setFormData({
        sku: '',
        name: '',
        category: '',
        quantity: 0,
        unitPrice: 0,
        reorderPoint: 0,
        location: '',
        supplier: '',
      });
    }
  }, [item, open]);

  const handleChange = (field) => (event) => {
    setFormData({
      ...formData,
      [field]: event.target.value,
    });
  };

  const handleSave = () => {
    onSave(formData);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {mode === 'edit' ? 'Edit Inventory Item' : 'Add New Inventory Item'}
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="SKU"
              value={formData.sku}
              onChange={handleChange('sku')}
              required
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Product Name"
              value={formData.name}
              onChange={handleChange('name')}
              required
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                value={formData.category}
                onChange={handleChange('category')}
                label="Category"
              >
                <MenuItem value="Electronics">Electronics</MenuItem>
                <MenuItem value="Clothing">Clothing</MenuItem>
                <MenuItem value="Home & Garden">Home & Garden</MenuItem>
                <MenuItem value="Sports">Sports</MenuItem>
                <MenuItem value="Books">Books</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Quantity"
              type="number"
              value={formData.quantity}
              onChange={handleChange('quantity')}
              required
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Unit Price"
              type="number"
              value={formData.unitPrice}
              onChange={handleChange('unitPrice')}
              InputProps={{
                startAdornment: <InputAdornment position="start">$</InputAdornment>,
              }}
              required
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Reorder Point"
              type="number"
              value={formData.reorderPoint}
              onChange={handleChange('reorderPoint')}
              required
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Location"
              value={formData.location}
              onChange={handleChange('location')}
              required
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Supplier"
              value={formData.supplier}
              onChange={handleChange('supplier')}
              required
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSave} variant="contained">
          {mode === 'edit' ? 'Update' : 'Add'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};


const InventoryManagement = () => {
  const [inventoryData, setInventoryData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [dialogMode, setDialogMode] = useState('add');
  const [draftItem, setDraftItem] = useState(null);

  const filteredData = inventoryData.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !categoryFilter || item.category === categoryFilter;
    const matchesStatus = !statusFilter || item.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const loadInventory = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchInventory();
      setInventoryData(data);
    } catch (err) {
      setError('Failed to fetch inventory data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  useEffect(() => {
    const draftRaw = sessionStorage.getItem('draft_inventory');
    if (!draftRaw) return;
    try {
      const draft = JSON.parse(draftRaw);
      setDraftItem(draft);
      setDialogMode('add');
      setEditingItem(null);
      setDialogOpen(true);
    } catch (err) {
      console.error('Failed to parse inventory draft', err);
    } finally {
      sessionStorage.removeItem('draft_inventory');
    }
  }, []);

  const handleEdit = (item) => {
    setDialogMode('edit');
    setEditingItem(item);
    setDraftItem(null);
    setDialogOpen(true);
  };

  const handleAdd = () => {
    setDialogMode('add');
    setEditingItem(null);
    setDraftItem(null);
    setDialogOpen(true);
  };

  const handleSave = async (formData) => {
    setLoading(true);
    setError(null);
    try {
      if (dialogMode === 'edit' && editingItem) {
        await updateInventory(editingItem._id || editingItem.id, formData);
      } else {
        await addInventory(formData);
      }
      await loadInventory();
    } catch (err) {
      setError('Failed to save inventory item');
    } finally {
      setLoading(false);
    }
    setEditingItem(null);
    setDraftItem(null);
    setDialogMode('add');
    setDialogOpen(false);
  };

  const handleDelete = async (id) => {
    setLoading(true);
    setError(null);
    try {
      await deleteInventory(id);
      await loadInventory();
    } catch (err) {
      setError('Failed to delete inventory item');
    } finally {
      setLoading(false);
    }
  };

  const totalValue = inventoryData.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  const lowStockItems = inventoryData.filter(item => item.status === 'Low Stock').length;
  const outOfStockItems = inventoryData.filter(item => item.status === 'Out of Stock').length;
  const stockHealthScore = Math.max(0, Math.min(100, 100 - lowStockItems * 2 - outOfStockItems * 4));
  const stockHealthDelta = (stockHealthScore / 100) * 4.2;

  const chartData = inventoryData.reduce((acc, item) => {
    const existing = acc.find(x => x.category === item.category);
    if (existing) {
      existing.value += item.quantity * item.unitPrice;
      existing.quantity += item.quantity;
    } else {
      acc.push({
        category: item.category,
        value: item.quantity * item.unitPrice,
        quantity: item.quantity,
      });
    }
    return acc;
  }, []);

  return (
    <Box
      sx={{
        minHeight: '100%',
        background: inventoryPalette.bg,
        color: inventoryPalette.textPrimary,
        borderRadius: 3,
        p: { xs: 2, md: 3 },
        '& .MuiTypography-root': { color: inventoryPalette.textPrimary },
      }}
    >
      {error && <Alert severity="error">{error}</Alert>}
      {loading && <LinearProgress sx={{ mb: 2 }} />}

      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} flexWrap="wrap" gap={2}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            Inventory Management
          </Typography>
          <Typography variant="body2" sx={{ color: inventoryPalette.textSecondary, mt: 0.5 }}>
            Regional Hub: Bentonville Central (AR-402)
          </Typography>
        </Box>
        <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
          <TextField
            placeholder="Search SKU or Product..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search sx={{ color: inventoryPalette.textMuted }} />
                </InputAdornment>
              ),
            }}
            sx={{
              minWidth: 260,
              '& .MuiInputBase-root': {
                background: inventoryPalette.panel,
                color: inventoryPalette.textPrimary,
                borderRadius: 2,
                boxShadow: '0 8px 20px rgba(20, 34, 74, 0.08)',
              },
            }}
          />
          <IconButton sx={{ color: inventoryPalette.textSecondary }}>
            <NotificationsNone />
          </IconButton>
          <Box display="flex" alignItems="center" gap={1.5}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: inventoryPalette.brandSoft,
                color: inventoryPalette.brand,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
              }}
            >
              AU
            </Box>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                Admin User
              </Typography>
              <Typography variant="caption" sx={{ color: inventoryPalette.textMuted }}>
                Warehouse Lead
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Alerts */}
      {lowStockItems > 0 && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {lowStockItems} items are running low on stock
        </Alert>
      )}
      {outOfStockItems > 0 && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {outOfStockItems} items are out of stock
        </Alert>
      )}

      {/* Summary Cards */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={4}>
          <Card
            sx={{
              background: inventoryPalette.panel,
              border: `1px solid ${inventoryPalette.panelBorder}`,
              boxShadow: '0 12px 28px rgba(20, 34, 74, 0.08)',
              height: '100%',
            }}
          >
            <CardContent sx={{ display: 'flex', gap: 3, alignItems: 'center' }}>
              <Box
                sx={{
                  width: 84,
                  height: 84,
                  borderRadius: '50%',
                  border: `10px solid ${inventoryPalette.brandSoft}`,
                  borderTopColor: inventoryPalette.accentBlue,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  {stockHealthScore}
                </Typography>
              </Box>
              <Box>
                <Typography variant="subtitle2" sx={{ color: inventoryPalette.accentBlue, fontWeight: 600 }}>
                  Stock Health
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 600, mt: 0.5, color: inventoryPalette.accentGreen }}>
                  Excellent
                </Typography>
                <Typography variant="body2" sx={{ color: inventoryPalette.textMuted, mt: 0.5 }}>
                  Performance this week
                </Typography>
                <Box display="flex" alignItems="center" gap={1} mt={1}>
                  <Typography variant="body2" sx={{ color: inventoryPalette.accentGreen, fontWeight: 600 }}>
                    +{stockHealthDelta.toFixed(1)}%
                  </Typography>
                  <Typography variant="caption" sx={{ color: inventoryPalette.textMuted }}>
                    vs last week
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={8}>
          <Grid container spacing={2}>
            {[
              {
                label: 'Total Items',
                value: inventoryData.length.toLocaleString(),
                accent: inventoryPalette.accentBlue,
                highlight: inventoryPalette.accentBlue,
              },
              {
                label: 'Total Value',
                value: `$${(totalValue / 1000000).toFixed(2)}M`,
                accent: inventoryPalette.brand,
                highlight: inventoryPalette.brand,
              },
              { label: 'Low Stock', value: lowStockItems, highlight: inventoryPalette.accentOrange },
              { label: 'Out of Stock', value: outOfStockItems, highlight: inventoryPalette.accentRed },
            ].map((card) => (
              <Grid item xs={6} md={3} key={card.label}>
                <Card
                  sx={{
                    background: inventoryPalette.panel,
                    border: `1px solid ${inventoryPalette.panelBorder}`,
                    boxShadow: '0 12px 28px rgba(20, 34, 74, 0.08)',
                    height: '100%',
                  }}
                >
                  <CardContent>
                    <Typography sx={{ color: card.accent || inventoryPalette.textSecondary, fontWeight: 600 }} gutterBottom>
                      {card.label}
                    </Typography>
                    <Typography
                      variant="h5"
                      sx={{ fontWeight: 600, color: card.highlight || inventoryPalette.textPrimary }}
                    >
                      {card.value}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={7}>
          <Paper
            sx={{
              p: 3,
              height: 320,
              background: inventoryPalette.panel,
              border: `1px solid ${inventoryPalette.panelBorder}`,
              boxShadow: '0 16px 30px rgba(20, 34, 74, 0.08)',
            }}
          >
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
              <Box>
                <Typography variant="h6" sx={{ color: inventoryPalette.brand }}>
                  Inventory Value by Category
                </Typography>
                <Typography variant="body2" sx={{ color: inventoryPalette.textSecondary }}>
                  Distribution across major departments
                </Typography>
              </Box>
              <Chip
                label="Last 30 Days"
                size="small"
                sx={{ background: inventoryPalette.brandSoft, color: inventoryPalette.brand, fontWeight: 600 }}
              />
            </Box>
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#edf0f7" />
                <XAxis dataKey="category" stroke={inventoryPalette.textMuted} tick={{ fontSize: 12 }} />
                <YAxis stroke={inventoryPalette.textMuted} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, 'Value']} />
                <Bar dataKey="value" fill={inventoryPalette.brand} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid item xs={12} md={5}>
          <Paper
            sx={{
              p: 3,
              height: 320,
              background: inventoryPalette.accentDark,
              color: '#e9f0ff',
              borderRadius: 3,
              boxShadow: '0 16px 30px rgba(8, 12, 22, 0.25)',
              '& .MuiTypography-root': { color: '#e9f0ff' },
            }}
          >
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6" sx={{ color: '#e9f0ff' }}>
                Smart Stock Entry
              </Typography>
              <Chip
                label="AUTO-DETECT ON"
                size="small"
                sx={{ background: 'rgba(45,91,255,0.25)', color: '#8fb0ff', fontWeight: 600 }}
              />
            </Box>
            <Box
              sx={{
                border: '1px dashed rgba(255,255,255,0.2)',
                borderRadius: 2,
                p: 3,
                textAlign: 'center',
                height: 170,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1,
              }}
            >
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#bcd1ff',
                  fontWeight: 700,
                }}
              >
                ⬆
              </Box>
              <Typography variant="body2">Drop manifests or CSV files here</Typography>
              <Typography variant="caption" sx={{ color: '#8ea3c5' }}>
                Supports .xlsx, .csv, .jpg
              </Typography>
            </Box>
            <Box display="flex" gap={2} mt={2}>
              <Button variant="contained" sx={{ flex: 1, background: inventoryPalette.accentBlue }}>
                Manual Entry
              </Button>
              <Button variant="outlined" sx={{ flex: 1, color: '#e9f0ff', borderColor: 'rgba(255,255,255,0.2)' }}>
                Scan Barcode
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Controls */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2} flexWrap="wrap" gap={2}>
        <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
          <Typography variant="h6" sx={{ color: inventoryPalette.textPrimary }}>
            Inventory Records
          </Typography>
          <Chip
            label={`${inventoryData.length.toLocaleString()} Total SKUs`}
            size="small"
            sx={{ background: inventoryPalette.brandSoft, color: inventoryPalette.brand, fontWeight: 600 }}
          />
          <Chip
            label={`${lowStockItems} At Risk`}
            size="small"
            sx={{ background: 'rgba(255,138,76,0.15)', color: inventoryPalette.accentOrange, fontWeight: 600 }}
          />
        </Box>
        <Box display="flex" gap={1.5} flexWrap="wrap">
          <Button
            variant="outlined"
            startIcon={<FilterList />}
            sx={{ color: inventoryPalette.brand, borderColor: inventoryPalette.brandSoft }}
          >
            Filter
          </Button>
          <Button
            variant="outlined"
            startIcon={<GetApp />}
            sx={{ color: inventoryPalette.accentBlue, borderColor: 'rgba(42,167,255,0.3)' }}
          >
            Export
          </Button>
        </Box>
      </Box>

      <Box display="flex" gap={2} mb={3} flexWrap="wrap">
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel sx={{ color: inventoryPalette.textSecondary }}>Category</InputLabel>
          <Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            label="Category"
            sx={{
              background: inventoryPalette.panelSoft,
              color: inventoryPalette.textPrimary,
              '& .MuiSelect-icon': { color: inventoryPalette.textMuted },
              '& .MuiOutlinedInput-notchedOutline': { borderColor: inventoryPalette.panelBorder },
            }}
          >
            <MenuItem value="">All Categories</MenuItem>
            <MenuItem value="Electronics">Electronics</MenuItem>
            <MenuItem value="Clothing">Clothing</MenuItem>
            <MenuItem value="Home & Garden">Home & Garden</MenuItem>
            <MenuItem value="Sports">Sports</MenuItem>
            <MenuItem value="Books">Books</MenuItem>
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel sx={{ color: inventoryPalette.textSecondary }}>Status</InputLabel>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            label="Status"
            sx={{
              background: inventoryPalette.panelSoft,
              color: inventoryPalette.textPrimary,
              '& .MuiSelect-icon': { color: inventoryPalette.textMuted },
              '& .MuiOutlinedInput-notchedOutline': { borderColor: inventoryPalette.panelBorder },
            }}
          >
            <MenuItem value="">All Status</MenuItem>
            <MenuItem value="In Stock">In Stock</MenuItem>
            <MenuItem value="Low Stock">Low Stock</MenuItem>
            <MenuItem value="Out of Stock">Out of Stock</MenuItem>
          </Select>
        </FormControl>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleAdd}
          sx={{ background: inventoryPalette.brand }}
        >
          Add Item
        </Button>
      </Box>

      {/* Inventory Table */}
      <TableContainer
        component={Paper}
        sx={{
          background: inventoryPalette.panel,
          border: `1px solid ${inventoryPalette.panelBorder}`,
          boxShadow: '0 16px 30px rgba(20, 34, 74, 0.08)',
          '& .MuiTableCell-body': { color: inventoryPalette.textPrimary },
          '& .MuiTableRow-root:hover': { backgroundColor: inventoryPalette.panelSoft },
        }}
      >
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ color: inventoryPalette.textSecondary }}>SKU</TableCell>
              <TableCell sx={{ color: inventoryPalette.textSecondary }}>Name</TableCell>
              <TableCell sx={{ color: inventoryPalette.textSecondary }}>Category</TableCell>
              <TableCell align="right" sx={{ color: inventoryPalette.textSecondary }}>Quantity</TableCell>
              <TableCell align="right" sx={{ color: inventoryPalette.textSecondary }}>Unit Price</TableCell>
              <TableCell align="right" sx={{ color: inventoryPalette.textSecondary }}>Total Value</TableCell>
              <TableCell sx={{ color: inventoryPalette.textSecondary }}>Status</TableCell>
              <TableCell sx={{ color: inventoryPalette.textSecondary }}>Location</TableCell>
              <TableCell sx={{ color: inventoryPalette.textSecondary }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredData.map((item) => (
              <InventoryItem
                key={item._id || item.id}
                item={item}
                onEdit={handleEdit}
                onDelete={() => handleDelete(item._id || item.id)}
              />
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add/Edit Dialog */}
      <AddEditDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false);
          setEditingItem(null);
          setDraftItem(null);
          setDialogMode('add');
        }}
        item={draftItem || editingItem}
        onSave={handleSave}
        mode={dialogMode}
      />
    </Box>
  );
};

export default InventoryManagement;

