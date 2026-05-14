import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Typography, Button, Card, List, ListItem, ListItemText, IconButton,
  TextField, Dialog, DialogTitle, DialogContent, DialogActions, Chip,
  Checkbox, FormControlLabel, FormGroup, ToggleButton, ToggleButtonGroup,
  Divider, Radio, RadioGroup, FormLabel, Paper,
} from '@mui/material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import MessageIcon from '@mui/icons-material/Message';
import SendIcon from '@mui/icons-material/Send';
import ScheduleIcon from '@mui/icons-material/Schedule';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { Timestamp } from 'firebase/firestore';
import { useAuth } from '../hooks/useAuth';
import { subscribeToMessages, createMessage, updateMessage, deleteMessage } from '../services/messages';
import { subscribeToContacts } from '../services/contacts';
import type { Message, Contact, MessageStatus, ContactSnapshot } from '../types';
import ConfirmDialog from '../components/ConfirmDialog';

type StatusFilter = 'all' | MessageStatus;
type SendMode = 'now' | 'schedule';

const formatDate = (ts: Timestamp) => {
  try { return format(ts.toDate(), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR }); }
  catch { return '—'; }
};

const getContactNames = (msg: Message, contactMap: Map<string, Contact>): string => {
  if (msg.contactSnapshots && msg.contactSnapshots.length > 0) {
    return msg.contactSnapshots.map((c) => c.name).join(', ');
  }
  const fromMap = msg.contactIds
    .map((id) => contactMap.get(id)?.name)
    .filter(Boolean)
    .join(', ');
  return fromMap || 'Contatos não encontrados';
};

const MessagesPage = () => {
  const { user } = useAuth();
  const { connectionId } = useParams<{ connectionId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const connectionName: string = location.state?.connectionName ?? 'Conexão';

  const [messages, setMessages] = useState<Message[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [now, setNow] = useState(() => new Date());
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Message | null>(null);
  const [content, setContent] = useState('');
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>([]);
  const [scheduledAt, setScheduledAt] = useState<Date | null>(new Date());
  const [sendMode, setSendMode] = useState<SendMode>('schedule');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Message | null>(null);

  // Re-render a cada minuto para atualizar status visual de mensagens agendadas
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!user || !connectionId) return;
    const unsub1 = subscribeToMessages(connectionId, user.uid, setMessages);
    const unsub2 = subscribeToContacts(connectionId, user.uid, setContacts);
    return () => { unsub1(); unsub2(); };
  }, [user, connectionId]);

  const contactMap = useMemo(() => new Map(contacts.map((c) => [c.id, c])), [contacts]);

  const isEffectivelySent = (msg: Message): boolean =>
    msg.status === 'sent' || (msg.status === 'scheduled' && msg.scheduledAt.toDate() <= now);

  const filteredMessages = useMemo(() => {
    if (statusFilter === 'all') return messages;
    if (statusFilter === 'sent') return messages.filter(isEffectivelySent);
    return messages.filter((m) => !isEffectivelySent(m));
  }, [messages, statusFilter, now]);

  const openCreate = () => {
    setEditing(null); setContent(''); setSelectedContactIds([]);
    setScheduledAt(new Date()); setSendMode('schedule'); setFormOpen(true);
  };

  const openEdit = (msg: Message) => {
    setEditing(msg); setContent(msg.content);
    setSelectedContactIds(msg.contactIds);
    setScheduledAt(msg.scheduledAt.toDate());
    setSendMode('schedule');
    setFormOpen(true);
  };

  const handleSave = async () => {
    if (!content.trim() || selectedContactIds.length === 0 || !user || !connectionId) return;
    if (sendMode === 'schedule' && !scheduledAt) return;

    const date = sendMode === 'now' ? new Date() : scheduledAt!;
    const status: MessageStatus = sendMode === 'now' ? 'sent' : 'scheduled';

    const selectedContacts: ContactSnapshot[] = selectedContactIds
      .map((id) => contactMap.get(id))
      .filter(Boolean)
      .map((c) => ({ id: c!.id, name: c!.name, phone: c!.phone }));

    if (editing) {
      await updateMessage(editing.id, {
        content: content.trim(),
        contactIds: selectedContactIds,
        scheduledAt: date,
      });
    } else {
      await createMessage(user.uid, connectionId, content.trim(), selectedContacts, date, status);
    }
    setFormOpen(false);
  };

  const toggleContact = (id: string) =>
    setSelectedContactIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );

  const handleDeleteConfirm = async () => {
    if (deleteTarget) await deleteMessage(deleteTarget.id);
    setConfirmOpen(false);
    setDeleteTarget(null);
  };

  const isSaveDisabled =
    !content.trim() ||
    selectedContactIds.length === 0 ||
    (sendMode === 'schedule' && !scheduledAt);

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
              <MessageIcon sx={{ color: '#1565c0', fontSize: 22 }} />
            </Box>
            <Box>
              <Typography variant="h5" fontWeight="bold" color="#1a237e">Mensagens</Typography>
              <Typography variant="body2" color="text.secondary">Gerencie os disparos desta conexão</Typography>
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
          Nova Mensagem
        </Button>
      </Box>

      <Box sx={{ mb: 3 }}>
        <ToggleButtonGroup
          value={statusFilter}
          exclusive
          onChange={(_, v) => { if (v) setStatusFilter(v); }}
          size="small"
          sx={{
            background: 'rgba(255,255,255,0.8)', borderRadius: 2,
            '& .MuiToggleButton-root': { borderRadius: '8px !important', fontWeight: 600, px: 2.5 },
            '& .Mui-selected': { background: 'rgba(21,101,192,0.12) !important', color: '#1565c0' },
          }}
        >
          <ToggleButton value="all">Todas</ToggleButton>
          <ToggleButton value="scheduled">
            <ScheduleIcon fontSize="small" sx={{ mr: 0.5 }} />Agendadas
          </ToggleButton>
          <ToggleButton value="sent">
            <CheckCircleIcon fontSize="small" sx={{ mr: 0.5 }} />Enviadas
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {filteredMessages.length === 0 ? (
        <Card
          elevation={0}
          sx={{
            borderRadius: 4, border: '2px dashed rgba(21,101,192,0.2)',
            background: 'rgba(255,255,255,0.7)', py: 8,
            display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center',
          }}
        >
          <MessageIcon sx={{ fontSize: 56, color: 'rgba(21,101,192,0.2)', mb: 1 }} />
          <Typography variant="h6" fontWeight="bold" color="#1a237e">Nenhuma mensagem encontrada.</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Tente mudar o filtro ou crie uma nova mensagem.
          </Typography>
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
            {filteredMessages.map((msg, i) => {
              const sent = isEffectivelySent(msg);
              const names = getContactNames(msg, contactMap);

              return (
                <Box key={msg.id}>
                  {i > 0 && <Divider sx={{ borderColor: 'rgba(21,101,192,0.07)' }} />}
                  <ListItem
                    sx={{ py: 2, px: 2.5 }}
                    secondaryAction={
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        {!sent && (
                          <IconButton size="small" onClick={() => openEdit(msg)}>
                            <EditIcon fontSize="small" sx={{ color: '#64748b' }} />
                          </IconButton>
                        )}
                        <IconButton size="small" onClick={() => { setDeleteTarget(msg); setConfirmOpen(true); }}>
                          <DeleteIcon fontSize="small" color="error" />
                        </IconButton>
                      </Box>
                    }
                  >
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pr: 8, flexWrap: 'wrap' }}>
                          <Typography variant="body1" fontWeight={600} color="#1a237e" sx={{ flex: 1, minWidth: 0 }} noWrap>
                            {msg.content}
                          </Typography>
                          <Chip
                            icon={sent ? <CheckCircleIcon /> : <ScheduleIcon />}
                            label={sent ? 'Enviado' : 'Agendado'}
                            color={sent ? 'success' : 'warning'}
                            size="small"
                            sx={{ fontWeight: 600 }}
                          />
                        </Box>
                      }
                      secondary={
                        <Box component="span">
                          <Typography variant="caption" display="block" color="text.secondary">
                            Para: {names}
                          </Typography>
                          <Typography variant="caption" display="block" color="text.disabled">
                            {sent
                              ? `Enviado em: ${msg.sentAt ? formatDate(msg.sentAt) : formatDate(msg.scheduledAt)}`
                              : `Agendado para: ${formatDate(msg.scheduledAt)}`}
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItem>
                </Box>
              );
            })}
          </List>
        </Card>
      )}

      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle fontWeight="bold" color="#1a237e">
          {editing ? 'Editar Mensagem' : 'Nova Mensagem'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 1 }}>
            <TextField
              label="Conteúdo da mensagem"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              multiline rows={3} fullWidth required
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />

            <Box>
              <Typography variant="subtitle2" fontWeight={600} color="#1a237e" gutterBottom>
                Contatos *
              </Typography>
              {contacts.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  Nenhum contato cadastrado nesta conexão.
                </Typography>
              ) : (
                <Paper variant="outlined" sx={{ maxHeight: 180, overflowY: 'auto', p: 1.5, borderRadius: 2 }}>
                  <FormGroup>
                    {contacts.map((c) => (
                      <FormControlLabel
                        key={c.id}
                        control={
                          <Checkbox
                            checked={selectedContactIds.includes(c.id)}
                            onChange={() => toggleContact(c.id)}
                            size="small"
                            sx={{ color: '#1565c0', '&.Mui-checked': { color: '#1565c0' } }}
                          />
                        }
                        label={<Typography variant="body2">{c.name} — {c.phone}</Typography>}
                      />
                    ))}
                  </FormGroup>
                </Paper>
              )}
            </Box>

            {!editing && (
              <Box>
                <FormLabel sx={{ fontWeight: 600, color: '#1a237e', fontSize: 14 }}>
                  Tipo de envio *
                </FormLabel>
                <RadioGroup
                  row value={sendMode}
                  onChange={(e) => setSendMode(e.target.value as SendMode)}
                  sx={{ mt: 0.5 }}
                >
                  <FormControlLabel
                    value="now"
                    control={<Radio size="small" sx={{ color: '#1565c0', '&.Mui-checked': { color: '#1565c0' } }} />}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <SendIcon fontSize="small" sx={{ color: '#1565c0' }} />
                        <Typography variant="body2" fontWeight={500}>Enviar Agora</Typography>
                      </Box>
                    }
                  />
                  <FormControlLabel
                    value="schedule"
                    control={<Radio size="small" sx={{ color: '#1565c0', '&.Mui-checked': { color: '#1565c0' } }} />}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <ScheduleIcon fontSize="small" sx={{ color: '#f59e0b' }} />
                        <Typography variant="body2" fontWeight={500}>Agendar</Typography>
                      </Box>
                    }
                  />
                </RadioGroup>
              </Box>
            )}

            {(sendMode === 'schedule' || editing) && (
              <DateTimePicker
                label="Agendar para *"
                value={scheduledAt}
                onChange={setScheduledAt}
                slotProps={{ textField: { fullWidth: true, sx: { '& .MuiOutlinedInput-root': { borderRadius: 2 } } } }}
              />
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setFormOpen(false)} sx={{ borderRadius: 2 }}>Cancelar</Button>
          <Button
            onClick={handleSave} variant="contained" disabled={isSaveDisabled}
            startIcon={sendMode === 'now' ? <SendIcon /> : <ScheduleIcon />}
            sx={{ borderRadius: 2, fontWeight: 700, background: 'linear-gradient(90deg, #1a237e 0%, #1565c0 100%)' }}
          >
            {sendMode === 'now' ? 'Enviar' : 'Agendar'}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={confirmOpen}
        title="Excluir Mensagem"
        description="Deseja excluir esta mensagem? Esta ação não pode ser desfeita."
        onConfirm={handleDeleteConfirm}
        onCancel={() => { setConfirmOpen(false); setDeleteTarget(null); }}
      />
    </Box>
  );
};

export default MessagesPage;
