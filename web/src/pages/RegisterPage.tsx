import { useState, type FormEvent } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Box, Card, CardContent, TextField, Button, Typography, Link, Alert,
  InputAdornment,
} from '@mui/material';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';

const RegisterPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password !== confirm) { setError('As senhas não coincidem.'); return; }
    if (password.length < 6) { setError('A senha deve ter ao menos 6 caracteres.'); return; }
    setError('');
    setLoading(true);
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      navigate('/connections');
    } catch (err: unknown) {
      const code = (err as { code?: string }).code;
      setError(code === 'auth/email-already-in-use' ? 'Este email já está cadastrado.' : 'Erro ao criar conta. Tente novamente.');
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
            Criar sua conta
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
                InputProps={{ startAdornment: <InputAdornment position="start"><EmailIcon fontSize="small" color="action" /></InputAdornment> }}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
              <TextField
                label="Senha"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                fullWidth
                autoComplete="new-password"
                InputProps={{ startAdornment: <InputAdornment position="start"><LockIcon fontSize="small" color="action" /></InputAdornment> }}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
              <TextField
                label="Confirmar Senha"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                fullWidth
                autoComplete="new-password"
                InputProps={{ startAdornment: <InputAdornment position="start"><LockOutlinedIcon fontSize="small" color="action" /></InputAdornment> }}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
              <Button
                type="submit"
                variant="contained"
                fullWidth
                disabled={loading}
                size="large"
                sx={{
                  borderRadius: 2, py: 1.5, fontWeight: 700, fontSize: 15,
                  background: 'linear-gradient(90deg, #1a237e 0%, #1565c0 100%)',
                  boxShadow: '0 4px 15px rgba(21,101,192,0.35)',
                  '&:hover': { background: 'linear-gradient(90deg, #0d1b6e 0%, #0d47a1 100%)' },
                }}
              >
                {loading ? 'Criando conta...' : 'Criar Conta'}
              </Button>
            </Box>
          </form>

          <Typography variant="body2" sx={{ mt: 3, textAlign: 'center' }}>
            Já tem conta?{' '}
            <Link component={RouterLink} to="/login" fontWeight={700}>
              Entrar
            </Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default RegisterPage;
