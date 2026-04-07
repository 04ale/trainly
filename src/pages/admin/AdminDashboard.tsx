import { useEffect, useState } from 'react';
import AppLayout from "@/components/layout/AppLayout";
import { supabase } from '@/lib/supabaseClient';
import {
  Users,
  CreditCard,
  Search,
  MoreHorizontal,
  Shield,
  ShieldCheck,
  Calendar
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from 'sonner';

export default function AdminDashboard() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeSubscribers: 0,
    totalAppointments: 0,
    totalRevenue: 0,
  });
  const [isPriceModalOpen, setIsPriceModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [newPrice, setNewPrice] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch stats
      const { count: usersCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
      const { count: activeCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('subscription_status', 'active');
      const { count: appointmentsCount } = await supabase.from('appointments').select('*', { count: 'exact', head: true });

      // Fetch active users to sum revenue
      const { data: activeUsers } = await supabase
        .from('profiles')
        .select('subscription_price')
        .eq('subscription_status', 'active');

      const totalRevenue = activeUsers?.reduce((acc, user) => acc + (Number(user.subscription_price) || 0), 0) || 0;

      setStats({
        totalUsers: usersCount || 0,
        activeSubscribers: activeCount || 0,
        totalAppointments: appointmentsCount || 0,
        totalRevenue: totalRevenue,
      });

      // Fetch users list
      const { data: usersData, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(usersData || []);
    } catch (err) {
      console.error("Error fetching admin data:", err);
      toast.error("Erro ao carregar dados administrativos.");
    } finally {
      setLoading(false);
    }
  };

  const toggleAdmin = async (userId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_admin: !currentStatus })
        .eq('id', userId);

      if (error) throw error;

      toast.success(`Status de admin atualizado!`);
      fetchData();
    } catch (err) {
      toast.error("Erro ao atualizar status de admin.");
    }
  };

  const openPriceUpdate = (user: any) => {
    setSelectedUser(user);
    setNewPrice(user.subscription_price?.toString() || "0");
    setIsPriceModalOpen(true);
  };

  const handleUpdatePrice = async () => {
    if (!selectedUser) return;
    
    const priceNum = parseFloat(newPrice.replace(',', '.'));
    if (isNaN(priceNum)) {
      toast.error("Valor inválido.");
      return;
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ subscription_price: priceNum })
        .eq('id', selectedUser.id);

      if (error) throw error;
      
      toast.success("Valor Atualizado", {
        description: "A mensalidade do profissional foi alterada com sucesso.",
      });
      setIsPriceModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error("Erro ao atualizar valor.");
    }
  };

  const filteredUsers = users.filter(user =>
    user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Painel Administrativo</h1>
          <p className="text-sm text-muted-foreground">Gerencie usuários, assinaturas e acompanhe o crescimento do Gracely.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-card p-6 rounded-3xl border shadow-sm space-y-2">
            <div className="flex items-center gap-3 text-primary">
              <Users className="w-5 h-5" />
              <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Total de Usuários</span>
            </div>
            <p className="text-3xl font-serif font-bold">{stats.totalUsers}</p>
          </div>
          <div className="bg-card p-6 rounded-3xl border shadow-sm space-y-2">
            <div className="flex items-center gap-3 text-emerald-600">
              <CreditCard className="w-5 h-5" />
              <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Assinantes Ativos</span>
            </div>
            <p className="text-3xl font-serif font-bold">{stats.activeSubscribers}</p>
          </div>
          <div className="bg-card p-6 rounded-3xl border shadow-sm space-y-2">
            <div className="flex items-center gap-3 text-blue-600">
              <ShieldCheck className="w-5 h-5" />
              <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Faturamento Mensal</span>
            </div>
            <p className="text-3xl font-serif font-bold text-blue-600">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(stats.totalRevenue)}
            </p>
          </div>
          <div className="bg-card p-6 rounded-3xl border shadow-sm space-y-2">
            <div className="flex items-center gap-3 text-cyan-600">
              <Calendar className="w-5 h-5" />
              <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Agendamentos</span>
            </div>
            <p className="text-3xl font-serif font-bold">{stats.totalAppointments}</p>
          </div>
        </div>

        {/* User Management Section */}
        <div className="bg-card rounded-3xl border shadow-sm overflow-hidden">
          <div className="p-6 border-b flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 className="text-xl font-serif font-bold">Gerenciamento de Usuários</h2>
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome ou ID..."
                className="pl-9 rounded-xl bg-muted/30"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Usuário</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Admin</TableHead>
                  <TableHead>Mensalidade</TableHead>
                  <TableHead>Cadastro</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                      Carregando dados...
                    </TableCell>
                  </TableRow>
                ) : filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                      Nenhum usuário encontrado.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        <div className="flex flex-col">
                          <span>{user.full_name || 'Sem nome'}</span>
                          <span className="text-[10px] text-muted-foreground whitespace-nowrap">{user.id}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="capitalize">
                          {user.category || 'N/A'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.subscription_status === 'active' ? 'default' : 'outline'}>
                          {user.subscription_status === 'active' ? 'Ativo' : 'Pendente'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {user.is_admin ? (
                          <Badge className="bg-primary/20 text-primary border-primary/20 hover:bg-primary/30">
                            <ShieldCheck className="w-3 h-3 mr-1" /> Sim
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground text-xs">Não</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm font-medium">
                          {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(user.subscription_price || 0)}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {new Date(user.created_at).toLocaleDateString('pt-BR')}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-xl">
                            <DropdownMenuItem
                              className="text-xs cursor-pointer"
                              onClick={() => toggleAdmin(user.id, user.is_admin)}
                            >
                              <Shield className="w-3.5 h-3.5 mr-2" />
                              {user.is_admin ? "Remover Admin" : "Tornar Admin"}
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-xs cursor-pointer"
                              onClick={() => openPriceUpdate(user)}
                            >
                              <CreditCard className="w-3.5 h-3.5 mr-2" />
                              Editar Mensalidade
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      <Dialog open={isPriceModalOpen} onOpenChange={setIsPriceModalOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-serif">Atualizar Mensalidade</DialogTitle>
            <DialogDescription>
              Defina o valor da assinatura para {selectedUser?.full_name}.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center space-x-2 py-4">
            <div className="grid flex-1 gap-2">
              <Label htmlFor="price" className="sr-only">
                Valor (R$)
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">R$</span>
                <Input
                  id="price"
                  type="text"
                  placeholder="0,00"
                  className="pl-9 rounded-xl h-12"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                />
              </div>
            </div>
          </div>
          <DialogFooter className="flex-row sm:justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-xl flex-1 sm:flex-none"
              onClick={() => setIsPriceModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              className="rounded-xl flex-1 sm:flex-none"
              onClick={handleUpdatePrice}
            >
              Salvar Alteração
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
