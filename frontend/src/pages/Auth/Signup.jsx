import React, { useState } from 'react';
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Alert,
  Link,
  InputAdornment,
  IconButton,
} from '@mui/material';
import { Visibility, VisibilityOff, Email, Lock, Person } from '@mui/icons-material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { register } from './authApi';

const authPalette = {
  bg: '#f5f7fb',
  panel: '#ffffff',
  panelSoft: '#f7f9fc',
  panelBorder: '#e6e9f2',
  textPrimary: '#1b1f3b',
  textSecondary: '#6b7394',
  textMuted: '#9aa3bd',
  brand: '#2d5bff',
  brandSoft: '#e9efff',
};

const inputSx = {
  '& .MuiInputBase-root': {
    background: authPalette.panelSoft,
    color: authPalette.textPrimary,
    borderRadius: 2,
  },
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: authPalette.panelBorder,
  },
  '& .MuiInputAdornment-root svg': {
    color: authPalette.textMuted,
  },
};

function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password });
      navigate('/login');
    } catch (err) {
      const message = err?.response?.data?.msg || 'Signup failed. Please try again.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: authPalette.bg,
        p: 2,
        color: authPalette.textPrimary,
        '& .MuiTypography-root': { color: authPalette.textPrimary },
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: 4,
          maxWidth: 440,
          width: '100%',
          background: authPalette.panel,
          border: `1px solid ${authPalette.panelBorder}`,
          boxShadow: '0 16px 30px rgba(20, 34, 74, 0.12)',
          color: authPalette.textPrimary,
        }}
      >
        <Typography variant="h4" gutterBottom>
          Create account
        </Typography>
        <Typography variant="body2" sx={{ color: authPalette.textSecondary }} gutterBottom>
          Join the supply chain platform
        </Typography>
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
          <TextField
            label="Full name"
            fullWidth
            required
            value={form.name}
            onChange={handleChange('name')}
            margin="normal"
            sx={inputSx}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Person />
                </InputAdornment>
              ),
            }}
          />
          <TextField
            label="Email"
            type="email"
            fullWidth
            required
            value={form.email}
            onChange={handleChange('email')}
            margin="normal"
            sx={inputSx}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Email />
                </InputAdornment>
              ),
            }}
          />
          <TextField
            label="Password"
            type={showPassword ? 'text' : 'password'}
            fullWidth
            required
            value={form.password}
            onChange={handleChange('password')}
            margin="normal"
            sx={inputSx}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Lock />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={() => setShowPassword((prev) => !prev)}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <TextField
            label="Confirm password"
            type={showConfirm ? 'text' : 'password'}
            fullWidth
            required
            value={form.confirmPassword}
            onChange={handleChange('confirmPassword')}
            margin="normal"
            sx={inputSx}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Lock />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle confirm password visibility"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    edge="end"
                  >
                    {showConfirm ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <Box
            sx={{
              mt: 2,
              p: 2,
              border: `1px dashed ${authPalette.panelBorder}`,
              borderRadius: 2,
              backgroundColor: authPalette.panelSoft,
            }}
          >
            <Typography variant="subtitle2">Face verification</Typography>
            <Typography variant="body2" sx={{ color: authPalette.textSecondary, mt: 0.5 }}>
              Placeholder for future OpenCV-based face verification.
            </Typography>
            <Box
              sx={{
                mt: 2,
                height: 140,
                borderRadius: 2,
                backgroundColor: authPalette.brandSoft,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: authPalette.textMuted,
                fontSize: 12,
              }}
            >
              Camera preview placeholder
            </Box>
            <Button
              variant="outlined"
              fullWidth
              sx={{ mt: 2, color: authPalette.brand, borderColor: authPalette.brandSoft }}
              disabled
            >
              Start verification
            </Button>
          </Box>
          <Button
            type="submit"
            variant="contained"
            fullWidth
            sx={{ mt: 2, background: authPalette.brand }}
            disabled={isLoading}
          >
            {isLoading ? 'Creating account...' : 'Sign Up'}
          </Button>
          <Typography variant="body2" sx={{ mt: 2 }}>
            Already have an account?{' '}
            <Link
              component={RouterLink}
              to="/login"
              underline="hover"
              sx={{ color: authPalette.brand, fontWeight: 600 }}
            >
              Sign in
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
}

export default Signup;
