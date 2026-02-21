// src/pages/LoyaltyProgram/LoyaltyProgram.jsx
import React, { useState, useEffect } from 'react';
import { fetchLoyalty, addLoyalty, updateLoyalty } from './loyaltyApi';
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
  Avatar,
  Badge,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
  Divider,
  CircularProgress,
  AvatarGroup,
} from '@mui/material';
import {
  Stars,
  EmojiEvents,
  CardGiftcard,
  TrendingUp,
  TrendingDown,
  People,
  LocalOffer,
  Casino,
  Refresh,
  Download,
  Search,
  Add,
  Edit,
  Visibility,
  Share,
  Redeem,
  WorkspacePremium,
  SportsEsports,
  Timeline,
  Leaderboard,
  Celebration,
  CardGiftcard as GiftIcon,  // ✅ Fixed: Using CardGiftcard as GiftIcon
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
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
} from 'recharts';

const loyaltyPalette = {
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

// Loyalty Metric Card Component
const LoyaltyMetricCard = ({ title, value, change, icon, color = loyaltyPalette.brand, subtitle }) => (
  <Card
    sx={{
      height: '100%',
      background: loyaltyPalette.panel,
      border: `1px solid ${loyaltyPalette.panelBorder}`,
      boxShadow: '0 12px 28px rgba(20, 34, 74, 0.08)',
    }}
  >
    <CardContent>
      <Box display="flex" alignItems="center" justifyContent="space-between">
        <Box>
          <Typography sx={{ color: loyaltyPalette.textSecondary }} gutterBottom variant="body2">
            {title}
          </Typography>
          <Typography variant="h4" component="h2" sx={{ fontWeight: 600, color }}>
            {value}
          </Typography>
          {subtitle && (
            <Typography variant="body2" sx={{ color: loyaltyPalette.textMuted }}>
              {subtitle}
            </Typography>
          )}
          <Box display="flex" alignItems="center" mt={1}>
            {change > 0 ? (
              <TrendingUp fontSize="small" sx={{ color: loyaltyPalette.accentGreen }} />
            ) : (
              <TrendingDown fontSize="small" sx={{ color: loyaltyPalette.accentRed }} />
            )}
            <Typography
              variant="body2"
              sx={{
                ml: 0.5,
                color: change > 0 ? loyaltyPalette.accentGreen : loyaltyPalette.accentRed,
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

// Customer Row Component
const CustomerRow = ({ customer, onView, onEdit }) => {
  const getTierColor = (tier) => {
    switch (tier) {
      case 'Platinum': return loyaltyPalette.brand;
      case 'Gold': return loyaltyPalette.accentOrange;
      case 'Silver': return loyaltyPalette.accentBlue;
      case 'Bronze': return loyaltyPalette.textMuted;
      default: return 'default';
    }
  };

  const getEngagementColor = (level) => {
    if (level >= 80) return loyaltyPalette.accentGreen;
    if (level >= 60) return loyaltyPalette.accentOrange;
    return loyaltyPalette.accentRed;
  };

  return (
    <TableRow hover>
      <TableCell>
        <Box display="flex" alignItems="center">
          <Avatar sx={{ mr: 2, bgcolor: getTierColor(customer.tier) }}>
            {customer.name.charAt(0)}
          </Avatar>
          <Box>
            <Typography variant="subtitle2">{customer.name}</Typography>
            <Typography variant="caption" sx={{ color: loyaltyPalette.textMuted }}>
              Member since {customer.joinDate}
            </Typography>
          </Box>
        </Box>
      </TableCell>
      <TableCell>
        <Chip
          label={customer.tier}
          sx={{
            backgroundColor: `${getTierColor(customer.tier)}1a`,
            color: getTierColor(customer.tier),
            fontWeight: 600,
          }}
          size="small"
          icon={<WorkspacePremium />}
        />
      </TableCell>
      <TableCell align="right">
        <Typography variant="subtitle2">{customer.points.toLocaleString()}</Typography>
        <Typography variant="caption" sx={{ color: loyaltyPalette.textMuted }}>
          points
        </Typography>
      </TableCell>
      <TableCell align="center">
        <Box display="flex" alignItems="center" justifyContent="center">
          <CircularProgress
            variant="determinate"
            value={customer.engagementLevel}
            size={40}
            sx={{ color: getEngagementColor(customer.engagementLevel) }}
          />
          <Typography variant="caption" sx={{ ml: 1 }}>
            {customer.engagementLevel}%
          </Typography>
        </Box>
      </TableCell>
      <TableCell align="right">{customer.totalSpent.toLocaleString()}</TableCell>
      <TableCell align="center">{customer.achievements}</TableCell>
      <TableCell>
        <IconButton onClick={() => onView(customer)} size="small" sx={{ color: loyaltyPalette.textMuted }}>
          <Visibility />
        </IconButton>
        <IconButton onClick={() => onEdit(customer)} size="small" sx={{ color: loyaltyPalette.brand }}>
          <Edit />
        </IconButton>
      </TableCell>
    </TableRow>
  );
};

// Spin Wheel Component
const SpinWheel = ({ onSpin, isSpinning }) => {
  const prizes = [
    { label: '10% Off', color: '#FF6B6B' },
    { label: '500 Points', color: '#4ECDC4' },
    { label: '5% Off', color: '#45B7D1' },
    { label: '1000 Points', color: '#96CEB4' },
    { label: 'Free Shipping', color: '#FFEAA7' },
    { label: '15% Off', color: '#DDA0DD' },
    { label: '2000 Points', color: '#98D8C8' },
    { label: 'Try Again', color: '#F7DC6F' },
  ];

  return (
    <Card
      sx={{
        textAlign: 'center',
        p: 3,
        background: loyaltyPalette.panel,
        border: `1px solid ${loyaltyPalette.panelBorder}`,
        boxShadow: '0 12px 28px rgba(20, 34, 74, 0.08)',
      }}
    >
      <Typography variant="h6" gutterBottom>
        Daily Spin Wheel
      </Typography>
      <Box
        sx={{
          width: 200,
          height: 200,
          borderRadius: '50%',
          border: `8px solid ${loyaltyPalette.brand}`,
          margin: '0 auto 20px',
          position: 'relative',
          background: `conic-gradient(${prizes.map((prize, index) =>
            `${prize.color} ${index * 45}deg ${(index + 1) * 45}deg`
          ).join(', ')})`,
          animation: isSpinning ? 'spin 3s ease-out' : 'none',
          '@keyframes spin': {
            '0%': { transform: 'rotate(0deg)' },
            '100%': { transform: 'rotate(1440deg)' },
          },
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 20,
            height: 20,
            backgroundColor: 'white',
            borderRadius: '50%',
            zIndex: 2,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            top: -10,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 0,
            height: 0,
            borderLeft: '10px solid transparent',
            borderRight: '10px solid transparent',
            borderTop: `20px solid ${loyaltyPalette.brand}`,
            zIndex: 3,
          }}
        />
      </Box>
      <Button
        variant="contained"
        onClick={onSpin}
        disabled={isSpinning}
        startIcon={<Casino />}
        size="large"
        sx={{ background: loyaltyPalette.brand }}
      >
        {isSpinning ? 'Spinning...' : 'Spin Now!'}
      </Button>
    </Card>
  );
};

// Achievement Badge Component
const AchievementBadge = ({ achievement, earned = false }) => (
  <Card
    sx={{
      p: 2,
      textAlign: 'center',
      opacity: earned ? 1 : 0.5,
      border: earned ? `2px solid ${loyaltyPalette.accentOrange}` : `1px solid ${loyaltyPalette.panelBorder}`,
      background: loyaltyPalette.panel,
    }}
  >
    <Avatar
      sx={{
        width: 60,
        height: 60,
        bgcolor: earned ? loyaltyPalette.accentOrange : loyaltyPalette.panelSoft,
        margin: '0 auto 10px',
      }}
    >
      <EmojiEvents />
    </Avatar>
    <Typography variant="subtitle2" gutterBottom>
      {achievement.name}
    </Typography>
    <Typography variant="caption" sx={{ color: loyaltyPalette.textMuted }}>
      {achievement.description}
    </Typography>
    {earned && (
      <Chip
        label="Earned"
        size="small"
        sx={{
          mt: 1,
          background: 'rgba(42,193,126,0.15)',
          color: loyaltyPalette.accentGreen,
          fontWeight: 600,
        }}
      />
    )}
  </Card>
);

// Tab Panel Component
function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`loyalty-tabpanel-${index}`}
      aria-labelledby={`loyalty-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

// Main Loyalty Program Component
function LoyaltyProgram() {
  const [tabValue, setTabValue] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [tierFilter, setTierFilter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState('add');
  const [dialogData, setDialogData] = useState(null);
  const [dialogLoading, setDialogLoading] = useState(false);

  const [loyaltyData, setLoyaltyData] = useState(null);
  const [error, setError] = useState(null);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  // Fetch loyalty data from backend
  const loadLoyaltyData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchLoyalty();
      setLoyaltyData(data);
    } catch (err) {
      setError('Failed to load loyalty data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadLoyaltyData();
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    const draftRaw = sessionStorage.getItem('draft_loyalty');
    if (!draftRaw) return;
    try {
      const draft = JSON.parse(draftRaw);
      setDialogData(draft);
      setDialogMode('add');
      setDialogOpen(true);
    } catch (err) {
      console.error('Failed to parse loyalty draft', err);
    } finally {
      sessionStorage.removeItem('draft_loyalty');
    }
  }, []);

  const handleRefreshData = () => {
    loadLoyaltyData();
  };

  const handleSpin = () => {
    setIsSpinning(true);
    setTimeout(() => {
      setIsSpinning(false);
      // Show prize dialog or notification
      alert('Congratulations! You won 500 points!');
    }, 3000);
  };

  const handleViewCustomer = (customer) => {
    console.log('View customer:', customer);
  };

  const handleEditCustomer = (customer) => {
    setDialogData(customer);
    setDialogMode('edit');
    setDialogOpen(true);
  };

  const handleAddCustomer = () => {
    setDialogData(null);
    setDialogMode('add');
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setDialogData(null);
    setDialogMode('add');
  };

  const handleDialogSave = async (form) => {
    setDialogLoading(true);
    setError(null);
    try {
      if (dialogMode === 'edit' && dialogData && (dialogData._id || dialogData.id)) {
        await updateLoyalty(dialogData._id || dialogData.id, form);
      } else {
        await addLoyalty(form);
      }
      await loadLoyaltyData();
      handleDialogClose();
    } catch (err) {
      setError('Failed to save loyalty data');
    } finally {
      setDialogLoading(false);
    }
  };

  const filteredCustomers = loyaltyData && loyaltyData.customers
    ? loyaltyData.customers.filter(customer => {
      const matchesSearch = customer.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesTier = !tierFilter || customer.tier === tierFilter;
      return matchesSearch && matchesTier;
    })
    : [];

  const metrics = loyaltyData?.metrics || {};
  const changes = loyaltyData?.changes || {};
  const engagementTrends = loyaltyData?.engagementTrends || [];
  const tierDistribution = loyaltyData?.tierDistribution || [];
  const achievements = loyaltyData?.achievements || [];
  const leaderboard = loyaltyData?.leaderboard || [];
  const alerts = loyaltyData?.alerts || [];

  return (
    <Box
      sx={{
        minHeight: '100%',
        width: '100%',
        boxSizing: 'border-box',
        background: loyaltyPalette.bg,
        color: loyaltyPalette.textPrimary,
        borderRadius: 3,
        p: { xs: 2, md: 3 },
        '& .MuiTypography-root': { color: loyaltyPalette.textPrimary },
      }}
    >
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" gutterBottom>
          Loyalty Gaming Program
        </Typography>
        <Box display="flex" gap={2}>
          <Tooltip title="Refresh Data">
            <IconButton onClick={handleRefreshData} disabled={isLoading} sx={{ color: loyaltyPalette.textSecondary }}>
              <Refresh />
            </IconButton>
          </Tooltip>
          <Button
            variant="outlined"
            startIcon={<Download />}
            sx={{ color: loyaltyPalette.brand, borderColor: loyaltyPalette.brandSoft }}
          >
            Export Report
          </Button>
          <Button variant="contained" startIcon={<GiftIcon />} sx={{ background: loyaltyPalette.brand }}>
            Create Campaign
          </Button>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleAddCustomer}
            sx={{ background: loyaltyPalette.brand }}
          >
            Add Customer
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
                      : loyaltyPalette.brandSoft,
                  color:
                    alert.type === 'warning'
                      ? loyaltyPalette.accentOrange
                      : loyaltyPalette.brand,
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
          <LoyaltyMetricCard
            title="Total Members"
            value={(metrics.totalMembers != null ? metrics.totalMembers : 0).toLocaleString()}
            change={changes.members != null ? changes.members : 0}
            icon={<People />}
            color={loyaltyPalette.brand}
            subtitle="Registered users"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <LoyaltyMetricCard
            title="Active Members"
            value={(metrics.activeMembers != null ? metrics.activeMembers : 0).toLocaleString()}
            change={changes.active != null ? changes.active : 0}
            icon={<TrendingUp />}
            color={loyaltyPalette.accentGreen}
            subtitle="Last 30 days"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <LoyaltyMetricCard
            title="Avg Points"
            value={(metrics.avgPointsPerMember != null ? metrics.avgPointsPerMember : 0).toLocaleString()}
            change={changes.points != null ? changes.points : 0}
            icon={<Stars />}
            color={loyaltyPalette.accentBlue}
            subtitle="Per member"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <LoyaltyMetricCard
            title="Redemption Rate"
            value={`${metrics.redemptionRate}%`}
            change={changes.redemption}
            icon={<CardGiftcard />}
            color={loyaltyPalette.accentOrange}
            subtitle="Points redeemed"
          />
        </Grid>
      </Grid>

      {/* Tabs Section */}
      <Paper
        sx={{
          width: '100%',
          background: loyaltyPalette.panel,
          border: `1px solid ${loyaltyPalette.panelBorder}`,
          boxShadow: '0 16px 30px rgba(20, 34, 74, 0.08)',
        }}
      >
        <Box sx={{ borderBottom: `1px solid ${loyaltyPalette.panelBorder}` }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            textColor="primary"
            indicatorColor="primary"
            sx={{
              '& .MuiTabs-indicator': { backgroundColor: loyaltyPalette.brand },
              '& .MuiTab-root': { color: loyaltyPalette.textSecondary, fontWeight: 600 },
              '& .Mui-selected': { color: loyaltyPalette.brand },
            }}
          >
            <Tab label="Member Dashboard" />
            <Tab label="Gaming Features" />
            <Tab label="Analytics" />
            <Tab label="Achievements" />
            <Tab label="Leaderboard" />
          </Tabs>
        </Box>

        {/* Tab 1: Member Dashboard */}
        <TabPanel value={tabValue} index={0}>
          <Box mb={3} display="flex" gap={2} flexWrap="wrap">
            <TextField
              placeholder="Search members..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: loyaltyPalette.textMuted }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                minWidth: 300,
                '& .MuiInputBase-root': {
                  background: loyaltyPalette.panel,
                  color: loyaltyPalette.textPrimary,
                  borderRadius: 2,
                  boxShadow: '0 8px 20px rgba(20, 34, 74, 0.08)',
                },
              }}
            />
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel sx={{ color: loyaltyPalette.textSecondary }}>Tier</InputLabel>
              <Select
                value={tierFilter}
                onChange={(e) => setTierFilter(e.target.value)}
                label="Tier"
                sx={{
                  background: loyaltyPalette.panelSoft,
                  color: loyaltyPalette.textPrimary,
                  '& .MuiSelect-icon': { color: loyaltyPalette.textMuted },
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: loyaltyPalette.panelBorder },
                }}
              >
                <MenuItem value="">All Tiers</MenuItem>
                <MenuItem value="Platinum">Platinum</MenuItem>
                <MenuItem value="Gold">Gold</MenuItem>
                <MenuItem value="Silver">Silver</MenuItem>
                <MenuItem value="Bronze">Bronze</MenuItem>
              </Select>
            </FormControl>
          </Box>

          <TableContainer
            component={Paper}
            sx={{
              background: loyaltyPalette.panel,
              border: `1px solid ${loyaltyPalette.panelBorder}`,
              boxShadow: '0 12px 28px rgba(20, 34, 74, 0.08)',
              '& .MuiTableCell-body': { color: loyaltyPalette.textPrimary },
              '& .MuiTableRow-root:hover': { backgroundColor: loyaltyPalette.panelSoft },
            }}
          >
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ color: loyaltyPalette.textSecondary }}>Member</TableCell>
                  <TableCell sx={{ color: loyaltyPalette.textSecondary }}>Tier</TableCell>
                  <TableCell align="right" sx={{ color: loyaltyPalette.textSecondary }}>Points</TableCell>
                  <TableCell align="center" sx={{ color: loyaltyPalette.textSecondary }}>Engagement</TableCell>
                  <TableCell align="right" sx={{ color: loyaltyPalette.textSecondary }}>Total Spent</TableCell>
                  <TableCell align="center" sx={{ color: loyaltyPalette.textSecondary }}>Achievements</TableCell>
                  <TableCell sx={{ color: loyaltyPalette.textSecondary }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredCustomers.map((customer) => (
                  <CustomerRow
                    key={customer.id}
                    customer={customer}
                    onView={handleViewCustomer}
                    onEdit={handleEditCustomer}
                  />
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        {/* Tab 2: Gaming Features */}
        <TabPanel value={tabValue} index={1}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <SpinWheel onSpin={handleSpin} isSpinning={isSpinning} />
            </Grid>
            <Grid item xs={12} md={4}>
              <Card
                sx={{
                  p: 3,
                  textAlign: 'center',
                  background: loyaltyPalette.panel,
                  border: `1px solid ${loyaltyPalette.panelBorder}`,
                  boxShadow: '0 12px 28px rgba(20, 34, 74, 0.08)',
                }}
              >
                <Typography variant="h6" gutterBottom>
                  Daily Check-in
                </Typography>
                <Box sx={{ mb: 2 }}>
                  <Avatar
                    sx={{
                      width: 80,
                      height: 80,
                      bgcolor: loyaltyPalette.accentGreen,
                      margin: '0 auto',
                    }}
                  >
                    <Celebration fontSize="large" />
                  </Avatar>
                </Box>
                <Typography variant="body2" sx={{ color: loyaltyPalette.textSecondary }} gutterBottom>
                  Check in daily to earn bonus points!
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={60}
                  sx={{ my: 2 }}
                />
                <Typography variant="caption" display="block" gutterBottom>
                  6/10 days this month
                </Typography>
                <Button variant="contained" fullWidth sx={{ background: loyaltyPalette.brand }}>
                  Check In (+50 points)
                </Button>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card
                sx={{
                  p: 3,
                  textAlign: 'center',
                  background: loyaltyPalette.panel,
                  border: `1px solid ${loyaltyPalette.panelBorder}`,
                  boxShadow: '0 12px 28px rgba(20, 34, 74, 0.08)',
                }}
              >
                <Typography variant="h6" gutterBottom>
                  Scratch Card
                </Typography>
                <Box
                  sx={{
                    width: 150,
                    height: 100,
                    bgcolor: loyaltyPalette.accentOrange,
                    borderRadius: 2,
                    margin: '0 auto 20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    '&:hover': {
                      bgcolor: '#d97706',
                    },
                  }}
                >
                  <Typography variant="h6" color="white">
                    SCRATCH
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ color: loyaltyPalette.textSecondary }} gutterBottom>
                  Scratch to reveal your prize!
                </Typography>
                <Button variant="outlined" fullWidth sx={{ color: loyaltyPalette.brand, borderColor: loyaltyPalette.brandSoft }}>
                  Get Scratch Card (100 points)
                </Button>
              </Card>
            </Grid>
          </Grid>

          <Divider sx={{ my: 4 }} />

          <Typography variant="h6" gutterBottom>
            Active Challenges
          </Typography>
          <Grid container spacing={2}>
            {[
              { title: 'Weekend Warrior', description: 'Shop on weekends for 3 weeks', progress: 67, reward: '1000 points' },
              { title: 'Review Guru', description: 'Write 5 product reviews', progress: 40, reward: '500 points' },
              { title: 'Social Butterfly', description: 'Share 3 products on social media', progress: 33, reward: '300 points' },
            ].map((challenge, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Card
                  sx={{
                    p: 2,
                    background: loyaltyPalette.panel,
                    border: `1px solid ${loyaltyPalette.panelBorder}`,
                    boxShadow: '0 12px 28px rgba(20, 34, 74, 0.08)',
                  }}
                >
                  <Typography variant="subtitle1" gutterBottom>
                    {challenge.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: loyaltyPalette.textSecondary }} gutterBottom>
                    {challenge.description}
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={challenge.progress}
                    sx={{ my: 1 }}
                  />
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="caption">
                      {challenge.progress}% complete
                    </Typography>
                    <Chip
                      label={challenge.reward}
                      size="small"
                      sx={{ background: loyaltyPalette.brandSoft, color: loyaltyPalette.brand, fontWeight: 600 }}
                    />
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        </TabPanel>

        {/* Tab 3: Analytics */}
        <TabPanel value={tabValue} index={2}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Typography variant="h6" gutterBottom sx={{ color: loyaltyPalette.brand }}>
                Engagement Trends
              </Typography>
              <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={engagementTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#edf0f7" />
                  <XAxis dataKey="month" stroke={loyaltyPalette.textMuted} />
                  <YAxis stroke={loyaltyPalette.textMuted} />
                  <RechartsTooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="logins"
                    stackId="1"
                    stroke={loyaltyPalette.brand}
                    fill={loyaltyPalette.brand}
                    name="Daily Logins"
                  />
                  <Area
                    type="monotone"
                    dataKey="purchases"
                    stackId="1"
                    stroke={loyaltyPalette.accentOrange}
                    fill={loyaltyPalette.accentOrange}
                    name="Purchases"
                  />
                  <Area
                    type="monotone"
                    dataKey="points"
                    stackId="2"
                    stroke={loyaltyPalette.accentGreen}
                    fill={loyaltyPalette.accentGreen}
                    name="Points Earned"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h6" gutterBottom sx={{ color: loyaltyPalette.brand }}>
                Tier Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={400}>
                <PieChart>
                  <Pie
                    data={tierDistribution}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="members"
                    label={({ tier, percentage }) => `${tier}: ${percentage}%`}
                  >
                    {tierDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={`hsl(${index * 90}, 70%, 50%)`} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Tab 4: Achievements */}
        <TabPanel value={tabValue} index={3}>
          <Typography variant="h6" gutterBottom sx={{ color: loyaltyPalette.brand }}>
            Available Achievements
          </Typography>
          <Grid container spacing={3}>
            {achievements.map((achievement) => (
              <Grid item xs={12} sm={6} md={4} key={achievement.id}>
                <AchievementBadge
                  achievement={achievement}
                  earned={Math.random() > 0.5} // Random for demo
                />
              </Grid>
            ))}
          </Grid>
        </TabPanel>

        {/* Tab 5: Leaderboard */}
        <TabPanel value={tabValue} index={4}>
          <Typography variant="h6" gutterBottom sx={{ color: loyaltyPalette.brand }}>
            Top Members This Month
          </Typography>
          <TableContainer
            component={Paper}
            sx={{
              background: loyaltyPalette.panel,
              border: `1px solid ${loyaltyPalette.panelBorder}`,
              boxShadow: '0 12px 28px rgba(20, 34, 74, 0.08)',
              '& .MuiTableCell-body': { color: loyaltyPalette.textPrimary },
            }}
          >
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell align="center" sx={{ color: loyaltyPalette.textSecondary }}>Rank</TableCell>
                  <TableCell sx={{ color: loyaltyPalette.textSecondary }}>Member</TableCell>
                  <TableCell sx={{ color: loyaltyPalette.textSecondary }}>Tier</TableCell>
                  <TableCell align="right" sx={{ color: loyaltyPalette.textSecondary }}>Points</TableCell>
                  <TableCell align="center" sx={{ color: loyaltyPalette.textSecondary }}>Badge</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {leaderboard.map((member) => (
                  <TableRow key={member.rank}>
                    <TableCell align="center">
                      <Avatar
                        sx={{
                          bgcolor: member.rank <= 3 ? 'gold' : 'grey.300',
                          width: 32,
                          height: 32,
                        }}
                      >
                        {member.rank}
                      </Avatar>
                    </TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center">
                        <Avatar sx={{ mr: 2, bgcolor: loyaltyPalette.brandSoft, color: loyaltyPalette.brand }}>
                          {member.name.charAt(0)}
                        </Avatar>
                        {member.name}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={member.tier}
                        sx={{
                          backgroundColor:
                            member.tier === 'Platinum'
                              ? loyaltyPalette.brandSoft
                              : loyaltyPalette.panelSoft,
                          color:
                            member.tier === 'Platinum'
                              ? loyaltyPalette.brand
                              : loyaltyPalette.textSecondary,
                          fontWeight: 600,
                        }}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right">
                      {member.points.toLocaleString()}
                    </TableCell>
                    <TableCell align="center">
                      {member.rank <= 3 && (
                        <EmojiEvents sx={{ color: loyaltyPalette.accentOrange }} />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>
      </Paper>

      <CustomerDialog
        open={dialogOpen}
        onClose={handleDialogClose}
        onSave={handleDialogSave}
        initialData={dialogData}
        loading={dialogLoading}
        mode={dialogMode}
      />
    </Box>
  );
}

function CustomerDialog({ open, onClose, onSave, initialData, loading, mode }) {
  const [form, setForm] = useState({
    name: '',
    tier: 'Bronze',
    points: '',
    engagementLevel: '',
    joinDate: '',
    totalSpent: '',
    achievements: '',
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        name: '',
        tier: 'Bronze',
        points: '',
        engagementLevel: '',
        joinDate: '',
        totalSpent: '',
        achievements: '',
        ...initialData,
      });
    } else {
      setForm({
        name: '',
        tier: 'Bronze',
        points: '',
        engagementLevel: '',
        joinDate: '',
        totalSpent: '',
        achievements: '',
      });
    }
  }, [initialData, open]);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSave = () => {
    onSave(form);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{mode === 'edit' ? 'Edit Customer' : 'Add Customer'}</DialogTitle>
      <DialogContent>
        <TextField label="Name" value={form.name} onChange={handleChange('name')} fullWidth margin="normal" />
        <FormControl fullWidth margin="normal">
          <InputLabel>Tier</InputLabel>
          <Select value={form.tier} onChange={handleChange('tier')} label="Tier">
            <MenuItem value="Bronze">Bronze</MenuItem>
            <MenuItem value="Silver">Silver</MenuItem>
            <MenuItem value="Gold">Gold</MenuItem>
            <MenuItem value="Platinum">Platinum</MenuItem>
          </Select>
        </FormControl>
        <TextField label="Points" value={form.points} onChange={handleChange('points')} type="number" fullWidth margin="normal" />
        <TextField label="Engagement Level" value={form.engagementLevel} onChange={handleChange('engagementLevel')} type="number" fullWidth margin="normal" />
        <TextField label="Join Date" value={form.joinDate} onChange={handleChange('joinDate')} fullWidth margin="normal" />
        <TextField label="Total Spent" value={form.totalSpent} onChange={handleChange('totalSpent')} type="number" fullWidth margin="normal" />
        <TextField label="Achievements" value={form.achievements} onChange={handleChange('achievements')} fullWidth margin="normal" />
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

export default LoyaltyProgram;
