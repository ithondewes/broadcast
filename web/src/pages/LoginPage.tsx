import { useState, type FormEvent } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Box, Card, CardContent, TextField, Button, Typography, Link, Alert,
  InputAdornment,
} from '@mui/material';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';

const LoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/connections');
    } catch {
      setError('Email ou senha inválidos. Verifique seus dados e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #eef2ff 0%, #e3f0ff 50%, #ede9fe 100%)',
      }}
    >
      <Card
        elevation={0}
        sx={{
          width: '100%',
          maxWidth: 420,
          borderRadius: 4,
          border: '1px solid rgba(21,101,192,0.12)',
          boxShadow: '0 8px 40px rgba(21,101,192,0.1)',
        }}
      >
        <CardContent sx={{ p: 5 }}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Box
              sx={{
                width: 72, height: 72, borderRadius: '50%',
                background: 'linear-gradient(135deg, #1565c0, #42a5f5)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                mx: 'auto', mb: 2, boxShadow: '0 4px 20px rgba(21,101,192,0.3)',
              }}
            >
              <Typography sx={{ fontSize: 36 }}>📢</Typography>
            </Box>
            <Typography variant="h5" fontWeight="bold" color="#1a237e">
              Broadcast
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Plataforma de disparo de mensagens
            </Typography>
          </Box>

          <Typography variant="h6" fontWeight={600} color="#1a237e" sx={{ mb: 3 }}>
            Entrar na sua conta
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}

          <form onSubmit={handleSubmit}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <TextField
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                fullWidth
                autoComplete="email"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailIcon fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
              <TextField
                label="Senha"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                fullWidth
                autoComplete="current-password"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
              <Button
                type="submit"
                variant="contained"
                fullWidth
                disabled={loading}
                size="large"
                sx={{
                  borderRadius: 2,
                  py: 1.5,
                  fontWeight: 700,
                  fontSize: 15,
                  background: 'linear-gradient(90deg, #1a237e 0%, #1565c0 100%)',
                  boxShadow: '0 4px 15px rgba(21,101,192,0.35)',
                  '&:hover': { background: 'linear-gradient(90deg, #0d1b6e 0%, #0d47a1 100%)' },
                }}
              >
                {loading ? 'Entrando...' : 'Entrar'}
              </Button>
            </Box>
          </form>

          <Typography variant="body2" sx={{ mt: 3, textAlign: 'center' }}>
            Não tem conta?{' '}
            <Link component={RouterLink} to="/register" fontWeight={700}>
              Cadastre-se
            </Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default LoginPage;
