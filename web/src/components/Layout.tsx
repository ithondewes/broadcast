import { Outlet, useNavigate } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, Box, Container } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import CampaignIcon from '@mui/icons-material/Campaign';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from '../hooks/useAuth';

const DecorativeCircles = () => (
  <>
    <Box
      sx={{
        position: 'fixed', top: -120, right: -120, width: 400, height: 400,
        borderRadius: '50%', background: 'rgba(21,101,192,0.06)', pointerEvents: 'none',
      }}
    />
    <Box
      sx={{
        position: 'fixed', bottom: -100, left: -100, width: 350, height: 350,
        borderRadius: '50%', background: 'rgba(21,101,192,0.05)', pointerEvents: 'none',
      }}
    />
    <Box
      sx={{
        position: 'fixed', top: '40%', right: '5%', width: 180, height: 180,
        borderRadius: '50%', background: 'rgba(66,165,245,0.05)', pointerEvents: 'none',
      }}
    />
  </>
);

const Layout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #eef2ff 0%, #e3f0ff 50%, #ede9fe 100%)',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <DecorativeCircles />

      <AppBar position="static" elevation={0} sx={{ background: 'linear-gradient(90deg, #1a237e 0%, #1565c0 100%)', zIndex: 10 }}>
        <Toolbar>
          <CampaignIcon sx={{ mr: 1 }} />
          <Typography
            variant="h6"
            fontWeight="bold"
            sx={{ flexGrow: 1, cursor: 'pointer', letterSpacing: 0.5 }}
            onClick={() => navigate('/connections')}
          >
            Broadcast
          </Typography>
          <Typography variant="body2" sx={{ mr: 2, opacity: 0.8, display: { xs: 'none', sm: 'block' } }}>
            {user?.email}
          </Typography>
          <Button color="inherit" startIcon={<LogoutIcon />} onClick={handleLogout} sx={{ fontWeight: 600 }}>
            Sair
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ flexGrow: 1, py: 4, position: 'relative', zIndex: 1 }}>
        <Outlet />
      </Container>
    </Box>
  );
};

export default Layout;
