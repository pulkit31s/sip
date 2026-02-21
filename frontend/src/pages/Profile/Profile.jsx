import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Paper,
  Avatar,
  Button,
  Chip,
  TextField,
  Divider,
  FormControlLabel,
  Switch,
} from '@mui/material';
import { Edit, Security } from '@mui/icons-material';

const profilePalette = {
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
};

const inputSx = {
  '& .MuiInputBase-root': {
    background: profilePalette.panelSoft,
    color: profilePalette.textPrimary,
    borderRadius: 2,
  },
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: profilePalette.panelBorder,
  },
};

function Profile() {
  const activity = [
    { label: 'Updated pricing rule thresholds', time: '2 hours ago' },
    { label: 'Reviewed supplier onboarding', time: 'Yesterday' },
    { label: 'Exported inventory report', time: '2 days ago' },
  ];

  return (
    <Box
      sx={{
        minHeight: '100%',
        width: '100%',
        boxSizing: 'border-box',
        background: profilePalette.bg,
        color: profilePalette.textPrimary,
        borderRadius: 3,
        p: { xs: 2, md: 3 },
        '& .MuiTypography-root': { color: profilePalette.textPrimary },
      }}
    >
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} flexWrap="wrap" gap={2}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            Profile
          </Typography>
          <Typography variant="body2" sx={{ color: profilePalette.textSecondary, mt: 0.5 }}>
            Manage your personal details and workspace preferences
          </Typography>
        </Box>
        <Box display="flex" gap={1.5}>
          <Button
            variant="outlined"
            startIcon={<Security />}
            sx={{ color: profilePalette.brand, borderColor: profilePalette.brandSoft }}
          >
            Security
          </Button>
          <Button
            variant="contained"
            startIcon={<Edit />}
            sx={{ background: profilePalette.brand }}
          >
            Edit Profile
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card
            sx={{
              background: profilePalette.panel,
              border: `1px solid ${profilePalette.panelBorder}`,
              boxShadow: '0 12px 28px rgba(20, 34, 74, 0.08)',
            }}
          >
            <CardContent>
              <Box display="flex" alignItems="center" gap={2} mb={2}>
                <Avatar sx={{ width: 64, height: 64, bgcolor: profilePalette.brandSoft, color: profilePalette.brand }}>
                  AU
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Admin User
                  </Typography>
                  <Typography variant="body2" sx={{ color: profilePalette.textSecondary }}>
                    Warehouse Lead
                  </Typography>
                </Box>
              </Box>
              <Divider sx={{ mb: 2 }} />
              <Box display="flex" flexDirection="column" gap={1.5}>
                <Typography variant="body2" sx={{ color: profilePalette.textSecondary }}>
                  Email: admin.user@walmart.com
                </Typography>
                <Typography variant="body2" sx={{ color: profilePalette.textSecondary }}>
                  Location: Bentonville, AR
                </Typography>
                <Typography variant="body2" sx={{ color: profilePalette.textSecondary }}>
                  Team: Supply Chain Intelligence
                </Typography>
              </Box>
              <Box display="flex" gap={1} mt={2} flexWrap="wrap">
                <Chip
                  label="Active"
                  size="small"
                  sx={{ background: 'rgba(42,193,126,0.15)', color: profilePalette.accentGreen, fontWeight: 600 }}
                />
                <Chip
                  label="Admin"
                  size="small"
                  sx={{ background: profilePalette.brandSoft, color: profilePalette.brand, fontWeight: 600 }}
                />
                <Chip
                  label="On Call"
                  size="small"
                  sx={{ background: 'rgba(255,138,76,0.15)', color: profilePalette.accentOrange, fontWeight: 600 }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper
            sx={{
              p: 3,
              background: profilePalette.panel,
              border: `1px solid ${profilePalette.panelBorder}`,
              boxShadow: '0 12px 28px rgba(20, 34, 74, 0.08)',
            }}
          >
            <Typography variant="h6" sx={{ color: profilePalette.brand, mb: 2 }}>
              Profile Settings
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField fullWidth label="Full Name" defaultValue="Admin User" sx={inputSx} />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField fullWidth label="Email" defaultValue="admin.user@walmart.com" sx={inputSx} />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField fullWidth label="Role" defaultValue="Warehouse Lead" sx={inputSx} />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField fullWidth label="Phone" defaultValue="+1 (555) 010-204" sx={inputSx} />
              </Grid>
            </Grid>
          </Paper>

          <Grid container spacing={3} mt={0.5}>
            <Grid item xs={12} md={6}>
              <Paper
                sx={{
                  p: 3,
                  background: profilePalette.panel,
                  border: `1px solid ${profilePalette.panelBorder}`,
                  boxShadow: '0 12px 28px rgba(20, 34, 74, 0.08)',
                }}
              >
                <Typography variant="h6" sx={{ color: profilePalette.brand, mb: 2 }}>
                  Preferences
                </Typography>
                <FormControlLabel
                  control={<Switch defaultChecked sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: profilePalette.brand } }} />}
                  label="Email notifications"
                />
                <FormControlLabel
                  control={<Switch sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: profilePalette.brand } }} />}
                  label="SMS alerts"
                />
                <FormControlLabel
                  control={<Switch defaultChecked sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: profilePalette.brand } }} />}
                  label="Weekly summary"
                />
              </Paper>
            </Grid>
            <Grid item xs={12} md={6}>
              <Paper
                sx={{
                  p: 3,
                  background: profilePalette.panel,
                  border: `1px solid ${profilePalette.panelBorder}`,
                  boxShadow: '0 12px 28px rgba(20, 34, 74, 0.08)',
                }}
              >
                <Typography variant="h6" sx={{ color: profilePalette.brand, mb: 2 }}>
                  Recent Activity
                </Typography>
                <Box display="flex" flexDirection="column" gap={2}>
                  {activity.map((item) => (
                    <Box key={item.label}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {item.label}
                      </Typography>
                      <Typography variant="caption" sx={{ color: profilePalette.textMuted }}>
                        {item.time}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
}

export default Profile;
