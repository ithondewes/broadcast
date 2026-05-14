import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Typography, Button, Card, List, ListItem, ListItemText,
  IconButton, TextField, Dialog, DialogTitle, DialogContent, DialogActions,
  Divider, Avatar, Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ContactsIcon from '@mui/icons-material/Contacts';
import PersonIcon from '@mui/icons-material/Person';
import PhoneIcon from '@mui/icons-material/Phone';
import { useAuth } from '../hooks/useAuth';
import { subscribeToContacts, createContact, updateContact, deleteContact } from '../services/contacts';
import type { Contact } from '../types';
import ConfirmDialog from '../components/ConfirmDialog';

const PersonIllustration = () => (
  <svg viewBox="0 0 160 160" fill="none" style={{ width: 130, height: 130, opacity: 0.45 }}>
    <circle cx="80" cy="80" r="70" fill="url(#pg1)" />
    <circle cx="80" cy="58" r="24" fill="white" fillOpacity="0.9" />
    <ellipse cx="80" cy="118" rx="38" ry="28" fill="white" fillOpacity="0.9" />
    <defs>
      <radialGradient id="pg1" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#42a5f5" />
        <stop offset="100%" stopColor="#1565c0" />
      </radialGradient>
    </defs>
  </svg>
);

const formatPhone = (value: string): string => {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
};

const ContactsPage = () => {
  const { user } = useAuth();
  const { connectionId } = useParams<{ connectionId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const connectionName: string = location.state?.connectionName ?? 'Conexão';

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [saveError, setSaveError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Contact | null>(null);

  useEffect(() => {
    if (!user || !connectionId) return;
    return subscribeToContacts(connectionId, user.uid, setContacts);
  }, [user, connectionId]);

  const openCreate = () => {
    setEditing(null); setName(''); setPhone(''); setSaveError(''); setFormOpen(true);
  };

  const openEdit = (c: Contact) => {
    setEditing(c); setName(c.name); setPhone(c.phone); setSaveError(''); setFormOpen(true);
  };

  const handleSave = async () => {
    const phoneDigits = phone.replace(/\D/g, '');
    if (!name.trim()) { setSaveError('Nome é obrigatório.'); return; }
    if (phoneDigits.length < 10 || phoneDigits.length > 11) { setSaveError('Número inválido. Use DDD + 9 dígitos.'); return; }
    if (!user || !connectionId) return;
    setSaveError('');
    try {
      if (editing) { await updateContact(editing.id, name.trim(), phone.trim()); }
      else { await createContact(user.uid, connectionId, name.trim(), phone.trim()); }
      setFormOpen(false);
    } catch {
      setSaveError('Erro ao salvar. Verifique sua conexão e tente novamente.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (deleteTarget) await deleteContact(deleteTarget.id);
    setConfirmOpen(false);
    setDeleteTarget(null);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <IconButton
          onClick={() => navigate('/connections')}
          sx={{ background: 'rgba(255,255,255,0.8)', '&:hover': { background: 'white' } }}
        >
          <ArrowBackIcon />
        </IconButton>
        <Box sx={{ flex: 1 }}>
          <Typography variant="caption" color="text.secondary" fontWeight={500}>
            {connectionName}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ width: 44, height: 44, borderRadius: 2.5, background: 'rgba(21,101,192,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ContactsIcon sx={{ color: '#1565c0', fontSize: 22 }} />
            </Box>
            <Box>
              <Typography variant="h5" fontWeight="bold" color="#1a237e">Contatos</Typography>
              <Typography variant="body2" color="text.secondary">Gerencie os contatos desta conexão</Typography>
            </Box>
          </Box>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={openCreate}
          sx={{
            borderRadius: 2, fontWeight: 700, px: 3,
            background: 'linear-gradient(90deg, #1a237e 0%, #1565c0 100%)',
            boxShadow: '0 4px 15px rgba(21,101,192,0.3)',
            '&:hover': { background: 'linear-gradient(90deg, #0d1b6e 0%, #0d47a1 100%)' },
          }}
        >
          Novo Contato
        </Button>
      </Box>

      {contacts.length === 0 ? (
        <Card
          elevation={0}
          sx={{
            borderRadius: 4, border: '2px dashed rgba(21,101,192,0.2)',
            background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(8px)',
          }}
        >
          <Box sx={{ py: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <PersonIllustration />
            <Typography variant="h6" fontWeight="bold" color="#1a237e" mt={1}>
              Nenhum contato cadastrado nesta conexão.
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 3, maxWidth: 320 }}>
              Você ainda não possui contatos cadastrados.<br />
              Adicione seu primeiro contato para começar.
            </Typography>
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={openCreate}
              sx={{ borderRadius: 2, fontWeight: 600, borderColor: '#1565c0', color: '#1565c0' }}
            >
              Adicionar Primeiro Contato
            </Button>
          </Box>
        </Card>
      ) : (
        <Card
          elevation={0}
          sx={{
            borderRadius: 3, border: '1px solid rgba(21,101,192,0.1)',
            background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(8px)',
            boxShadow: '0 4px 20px rgba(21,101,192,0.08)',
          }}
        >
          <List disablePadding>
            {contacts.map((contact, i) => (
              <Box key={contact.id}>
                {i > 0 && <Divider sx={{ borderColor: 'rgba(21,101,192,0.07)' }} />}
                <ListItem
                  sx={{ py: 1.5, px: 2.5 }}
                  secondaryAction={
                    <Box>
                      <IconButton size="small" onClick={() => openEdit(contact)} sx={{ mr: 0.5 }}>
                        <EditIcon fontSize="small" sx={{ color: '#64748b' }} />
                      </IconButton>
                      <IconButton size="small" onClick={() => { setDeleteTarget(contact); setConfirmOpen(true); }}>
                        <DeleteIcon fontSize="small" color="error" />
                      </IconButton>
                    </Box>
                  }
                >
                  <Avatar sx={{ mr: 2, background: 'linear-gradient(135deg, #1565c0, #42a5f5)', width: 40, height: 40 }}>
                    <PersonIcon fontSize="small" />
                  </Avatar>
                  <ListItemText
                    primary={<Typography fontWeight={600} color="#1a237e">{contact.name}</Typography>}
                    secondary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.3 }}>
                        <PhoneIcon sx={{ fontSize: 13, color: 'text.disabled' }} />
                        <Typography variant="caption" color="text.secondary">{contact.phone}</Typography>
                      </Box>
                    }
                  />
                </ListItem>
              </Box>
            ))}
          </List>
        </Card>
      )}

      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle fontWeight="bold" color="#1a237e">
          {editing ? 'Editar Contato' : 'Novo Contato'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1 }}>
            {saveError && <Alert severity="error" sx={{ borderRadius: 2 }}>{saveError}</Alert>}
            <TextField
              autoFocus
              label="Nome"
              value={name}
              onChange={(e) => setName(e.target.value)}
              fullWidth
              required
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />
            <TextField
              label="Telefone"
              value={phone}
              onChange={(e) => setPhone(formatPhone(e.target.value))}
              fullWidth
              required
              placeholder="(11) 99999-9999"
              inputProps={{ maxLength: 16 }}
              helperText="DDD + 9 dígitos"
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setFormOpen(false)} sx={{ borderRadius: 2 }}>Cancelar</Button>
          <Button
            onClick={handleSave}
            variant="contained"
            disabled={!name.trim() || phone.replace(/\D/g, '').length < 10}
            sx={{ borderRadius: 2, background: 'linear-gradient(90deg, #1a237e 0%, #1565c0 100%)' }}
          >
            Salvar
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={confirmOpen}
        title="Excluir Contato"
        description={`Deseja excluir o contato "${deleteTarget?.name}"?`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => { setConfirmOpen(false); setDeleteTarget(null); }}
      />
    </Box>
  );
};

export default ContactsPage;
