import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Card, CardContent, CardActions, IconButton,
  TextField, Dialog, DialogTitle, DialogContent, DialogActions, Menu,
  MenuItem, ListItemIcon, Divider,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ContactsIcon from '@mui/icons-material/Contacts';
import MessageIcon from '@mui/icons-material/Message';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import HubIcon from '@mui/icons-material/Hub';
import { useAuth } from '../hooks/useAuth';
import {
  subscribeToConnections,
  createConnection,
  updateConnection,
  deleteConnectionWithData,
} from '../services/connections';
import type { Connection } from '../types';
import ConfirmDialog from '../components/ConfirmDialog';

const NetworkIllustration = () => (
  <svg viewBox="0 0 200 180" fill="none" style={{ width: 160, height: 140, opacity: 0.5 }}>
    <circle cx="100" cy="55" r="18" fill="url(#g1)" />
    <circle cx="45" cy="130" r="13" fill="url(#g1)" />
    <circle cx="155" cy="130" r="13" fill="url(#g1)" />
    <circle cx="25" cy="75" r="9" fill="#90caf9" />
    <circle cx="175" cy="75" r="9" fill="#90caf9" />
    <circle cx="100" cy="160" r="7" fill="#90caf9" />
    <line x1="100" y1="73" x2="45" y2="117" stroke="#1565c0" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="100" y1="73" x2="155" y2="117" stroke="#1565c0" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="45" y1="117" x2="25" y2="84" stroke="#42a5f5" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="155" y1="117" x2="175" y2="84" stroke="#42a5f5" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="45" y1="143" x2="100" y2="153" stroke="#42a5f5" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="155" y1="143" x2="100" y2="153" stroke="#42a5f5" strokeWidth="1.5" strokeLinecap="round" />
    <defs>
      <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#1565c0" />
        <stop offset="100%" stopColor="#42a5f5" />
      </linearGradient>
    </defs>
  </svg>
);

const PageHeader = ({ onNew }: { onNew: () => void }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <Box sx={{ width: 52, height: 52, borderRadius: 3, background: 'rgba(21,101,192,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <HubIcon sx={{ color: '#1565c0', fontSize: 28 }} />
      </Box>
      <Box>
        <Typography variant="h5" fontWeight="bold" color="#1a237e">Conexões</Typography>
        <Typography variant="body2" color="text.secondary">Gerencie suas conexões de transmissão</Typography>
      </Box>
    </Box>
    <Button
      variant="contained"
      startIcon={<AddIcon />}
      onClick={onNew}
      sx={{
        borderRadius: 2, fontWeight: 700, px: 3,
        background: 'linear-gradient(90deg, #1a237e 0%, #1565c0 100%)',
        boxShadow: '0 4px 15px rgba(21,101,192,0.3)',
        '&:hover': { background: 'linear-gradient(90deg, #0d1b6e 0%, #0d47a1 100%)' },
      }}
    >
      Nova Conexão
    </Button>
  </Box>
);

const ConnectionsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [connections, setConnections] = useState<Connection[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Connection | null>(null);
  const [name, setName] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Connection | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [menuTarget, setMenuTarget] = useState<Connection | null>(null);

  useEffect(() => {
    if (!user) return;
    return subscribeToConnections(user.uid, setConnections);
  }, [user]);

  const openCreate = () => { setEditing(null); setName(''); setFormOpen(true); };

  const openEdit = (conn: Connection) => {
    setEditing(conn); setName(conn.name); setFormOpen(true);
    setMenuAnchor(null);
  };

  const openConfirm = (conn: Connection) => {
    setDeleteTarget(conn); setConfirmOpen(true);
    setMenuAnchor(null);
  };

  const handleSave = async () => {
    if (!name.trim() || !user) return;
    if (editing) { await updateConnection(editing.id, name.trim()); }
    else { await createConnection(user.uid, name.trim()); }
    setFormOpen(false);
  };

  const handleDeleteConfirm = async () => {
    if (deleteTarget) await deleteConnectionWithData(deleteTarget.id);
    setConfirmOpen(false);
    setDeleteTarget(null);
  };

  const goTo = (path: string, connName: string) =>
    navigate(path, { state: { connectionName: connName } });

  return (
    <Box>
      <PageHeader onNew={openCreate} />

      {connections.length === 0 ? (
        <Card
          elevation={0}
          sx={{
            borderRadius: 4, border: '2px dashed rgba(21,101,192,0.2)',
            background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(8px)',
          }}
        >
          <CardContent sx={{ py: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <NetworkIllustration />
            <Typography variant="h6" fontWeight="bold" color="#1a237e" mt={2}>
              Nenhuma conexão cadastrada.
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 3 }}>
              Você ainda não possui conexões de transmissão.<br />
              Crie sua primeira conexão para começar.
            </Typography>
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={openCreate}
              sx={{ borderRadius: 2, fontWeight: 600, borderColor: '#1565c0', color: '#1565c0' }}
            >
              Criar Primeira Conexão
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: '1fr 1fr 1fr' }, gap: 3 }}>
          {connections.map((conn) => (
            <Card
              key={conn.id}
              elevation={0}
              sx={{
                borderRadius: 3, border: '1px solid rgba(21,101,192,0.1)',
                background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(8px)',
                boxShadow: '0 4px 20px rgba(21,101,192,0.08)',
                transition: 'box-shadow 0.2s',
                '&:hover': { boxShadow: '0 8px 30px rgba(21,101,192,0.15)' },
              }}
            >
              <CardContent sx={{ pb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Typography variant="h6" fontWeight="bold" color="#1a237e">
                    {conn.name}
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={(e) => { setMenuAnchor(e.currentTarget); setMenuTarget(conn); }}
                  >
                    <MoreVertIcon fontSize="small" />
                  </IconButton>
                </Box>
              </CardContent>
              <Divider sx={{ borderColor: 'rgba(21,101,192,0.08)' }} />
              <CardActions sx={{ px: 2, py: 1.5, justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                  <Button
                    size="small"
                    startIcon={<ContactsIcon fontSize="small" />}
                    onClick={() => goTo(`/connections/${conn.id}/contacts`, conn.name)}
                    sx={{ fontSize: 12, fontWeight: 600, color: '#1565c0' }}
                  >
                    Contatos
                  </Button>
                  <Button
                    size="small"
                    startIcon={<MessageIcon fontSize="small" />}
                    onClick={() => goTo(`/connections/${conn.id}/messages`, conn.name)}
                    sx={{ fontSize: 12, fontWeight: 600, color: '#1565c0' }}
                  >
                    Mensagens
                  </Button>
                </Box>
                <Box>
                  <IconButton size="small" onClick={() => openEdit(conn)}>
                    <EditIcon fontSize="small" sx={{ color: '#64748b' }} />
                  </IconButton>
                  <IconButton size="small" onClick={() => openConfirm(conn)}>
                    <DeleteIcon fontSize="small" color="error" />
                  </IconButton>
                </Box>
              </CardActions>
            </Card>
          ))}
        </Box>
      )}

      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)} PaperProps={{ sx: { borderRadius: 2, boxShadow: '0 4px 20px rgba(0,0,0,0.12)' } }}>
        <MenuItem onClick={() => menuTarget && openEdit(menuTarget)}>
          <ListItemIcon><EditIcon fontSize="small" /></ListItemIcon>
          Editar
        </MenuItem>
        <MenuItem onClick={() => menuTarget && openConfirm(menuTarget)} sx={{ color: 'error.main' }}>
          <ListItemIcon><DeleteIcon fontSize="small" color="error" /></ListItemIcon>
          Excluir
        </MenuItem>
      </Menu>

      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle fontWeight="bold" color="#1a237e">
          {editing ? 'Editar Conexão' : 'Nova Conexão'}
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            label="Nome da Conexão"
            value={name}
            onChange={(e) => setName(e.target.value)}
            fullWidth
            margin="dense"
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setFormOpen(false)} sx={{ borderRadius: 2 }}>Cancelar</Button>
          <Button
            onClick={handleSave}
            variant="contained"
            disabled={!name.trim()}
            sx={{ borderRadius: 2, background: 'linear-gradient(90deg, #1a237e 0%, #1565c0 100%)' }}
          >
            Salvar
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={confirmOpen}
        title="Excluir Conexão"
        description={`Deseja excluir "${deleteTarget?.name}"? Todos os contatos e mensagens vinculados também serão excluídos.`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => { setConfirmOpen(false); setDeleteTarget(null); }}
      />
    </Box>
  );
};

export default ConnectionsPage;
