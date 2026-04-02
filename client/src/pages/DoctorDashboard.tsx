import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import {
  Users,
  Calendar,
  FileText,
  TestTube,
  Bell,
  Home,
  LogOut,
  ChevronRight,
  Plus,
  CheckCircle,
  Search,
  Clock,
  User,
  Pill,
  X,
  Send,
  ClipboardList,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Streamdown } from "streamdown";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

function DoctorSidebar({ activeTab, setActiveTab }: { activeTab: string; setActiveTab: (t: string) => void }) {
  const { user, logout } = useAuth();
  const notifs = trpc.notifications.myNotifications.useQuery();
  const unread = notifs.data?.filter(n => !n.read).length ?? 0;

  const items = [
    { id: "overview", label: "Visão Geral", icon: Home },
    { id: "appointments", label: "Consultas", icon: Calendar },
    { id: "patients", label: "Pacientes", icon: Users },
    { id: "prescriptions", label: "Receitas", icon: Pill },
    { id: "exams", label: "Exames", icon: TestTube },
    { id: "notifications", label: "Notificações", icon: Bell, badge: unread },
  ];

  return (
    <aside className="w-64 bg-sidebar min-h-screen flex flex-col">
      <div className="p-6 border-b border-sidebar-border">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-sidebar-primary/20 flex items-center justify-center">
            <span className="text-sidebar-primary font-bold text-sm">CC</span>
          </div>
          <span className="font-serif font-semibold text-lg text-sidebar-foreground">CapilCare</span>
        </Link>
        <div className="mt-2">
          <Badge className="bg-primary/20 text-primary border-primary/30 text-xs">Painel Médico</Badge>
        </div>
      </div>

      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-sidebar-accent flex items-center justify-center">
            <span className="text-sidebar-accent-foreground font-semibold text-sm">
              {user?.name?.charAt(0)?.toUpperCase() ?? "M"}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-sidebar-foreground truncate">{user?.name ?? "Médico"}</div>
            <div className="text-xs text-sidebar-foreground/60">Administrador</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {items.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left
              ${activeTab === item.id
                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              }`}
          >
            <item.icon className="w-4 h-4 flex-shrink-0" />
            <span className="flex-1">{item.label}</span>
            {item.badge ? (
              <span className="bg-destructive text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {item.badge}
              </span>
            ) : null}
          </button>
        ))}
      </nav>

      <div className="p-3 border-t border-sidebar-border">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:bg-destructive/20 hover:text-destructive transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sair
        </button>
      </div>
    </aside>
  );
}

function AssessmentModal({ assessmentId, onClose }: { assessmentId: number; onClose: () => void }) {
  const { data: assessment, isLoading } = trpc.assessment.getById.useQuery({ id: assessmentId });

  const gradeColor = (grade: number) => {
    if (grade <= 2) return "text-green-600";
    if (grade <= 4) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-primary" />
            Avaliação Capilar Inteligente
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="py-12 text-center text-muted-foreground">Carregando avaliação...</div>
        ) : assessment ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-muted/40 rounded-xl text-center">
                <div className="text-xs text-muted-foreground mb-1">Grau Norwood</div>
                <div className={`text-3xl font-bold font-serif ${gradeColor(assessment.norwoodGrade ?? 0)}`}>
                  {assessment.norwoodGrade}
                </div>
              </div>
              <div className="p-4 bg-muted/40 rounded-xl text-center">
                <div className="text-xs text-muted-foreground mb-1">Recomendação</div>
                <Badge className="mt-1 capitalize">
                  {assessment.recommendation === "medication" ? "Medicamentosa" : assessment.recommendation === "transplant" ? "Transplante" : "Consulta"}
                </Badge>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <Search className="w-4 h-4 text-primary" />
                Respostas do Questionário
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {Object.entries(assessment.answers as Record<string, string>).map(([key, value]) => (
                  <div key={key} className="p-2 border border-border rounded-lg bg-white">
                    <span className="font-medium text-muted-foreground">{key}: </span>
                    <span className="text-foreground">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-foreground mb-2">Resultados da sua análise</h4>
              <div className="prose prose-sm max-w-none text-muted-foreground bg-muted/20 p-4 rounded-xl">
                <Streamdown>{assessment.aiAnalysis ?? ""}</Streamdown>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-12 text-center text-destructive">Erro ao carregar avaliação.</div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function DoctorOverview() {
  const appointments = trpc.appointments.allAppointments.useQuery();
  const patients = trpc.patients.list.useQuery();
  const examRequests = trpc.exams.myExamRequests.useQuery();

  const pending = appointments.data?.filter(a => a.status === "pending").length ?? 0;
  const today = appointments.data?.filter(a => {
    const d = new Date(a.scheduledAt);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  }).length ?? 0;

  const typeLabel: Record<string, string> = {
    online_consultation: "Teleconsulta — CapilCare",
    presential_consultation: "Consulta Presencial — Clínica",
    annual_plan: "Plano Anual — Acompanhamento",
  };

  const statusColor: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    confirmed: "bg-green-100 text-green-700",
    completed: "bg-blue-100 text-blue-700",
    cancelled: "bg-red-100 text-red-700",
  };

  const statusLabel: Record<string, string> = {
    pending: "Aguardando",
    confirmed: "Confirmada",
    completed: "Concluída",
    cancelled: "Cancelada",
  };

  const paymentStatusLabel: Record<string, string> = {
    pending: "Pagamento Pendente",
    paid: "Pago",
    failed: "Falha no Pagamento",
  };

  const paymentStatusColor: Record<string, string> = {
    pending: "bg-orange-100 text-orange-700",
    paid: "bg-emerald-100 text-emerald-700",
    failed: "bg-red-100 text-red-700",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-foreground mb-1">Painel Médico</h1>
        <p className="text-muted-foreground text-sm">Gerencie consultas, pacientes e documentos.</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total de Pacientes", value: patients.data?.length ?? 0, icon: Users, color: "text-primary" },
          { label: "Consultas Hoje", value: today, icon: Calendar, color: "text-blue-600" },
          { label: "Aguardando Confirmação", value: pending, icon: Clock, color: "text-yellow-600" },
          { label: "Exames Pendentes", value: examRequests.data?.filter(e => e.status === "uploaded").length ?? 0, icon: TestTube, color: "text-emerald-600" },
        ].map((stat, i) => (
          <Card key={i} className="border-border">
            <CardContent className="p-4 text-center">
              <stat.icon className={`w-6 h-6 ${stat.color} mx-auto mb-2`} />
              <div className="text-2xl font-bold font-serif text-foreground">{stat.value}</div>
              <div className="text-xs text-muted-foreground leading-tight">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="font-serif text-lg">Próximas Consultas</CardTitle>
        </CardHeader>
        <CardContent>
          {appointments.data?.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              <Calendar className="w-8 h-8 mx-auto mb-2 opacity-40" />
              Nenhuma consulta agendada.
            </div>
          ) : (
            <div className="space-y-3">
              {appointments.data?.slice(0, 5).map(appt => (
                <div key={appt.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/40">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-foreground">
                        {typeLabel[appt.type] ?? appt.type}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(appt.scheduledAt).toLocaleDateString("pt-BR", {
                          day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit"
                        })}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex gap-2">
                      <Badge className={`${paymentStatusColor[appt.paymentStatus ?? "pending"]} border-0 text-[10px] py-0 h-5`}>
                        {paymentStatusLabel[appt.paymentStatus ?? "pending"]}
                      </Badge>
                      <Badge className={`${statusColor[appt.status]} border-0 text-[10px] py-0 h-5`}>
                        {statusLabel[appt.status]}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function AppointmentsManagement() {
  const appointments = trpc.appointments.allAppointments.useQuery();
  const updateStatus = trpc.appointments.updateStatus.useMutation({
    onSuccess: () => { toast.success("Status atualizado!"); appointments.refetch(); },
    onError: () => toast.error("Erro ao atualizar status."),
  });

  const [meetingLink, setMeetingLink] = useState<Record<number, string>>({});
  const [viewAssessmentId, setViewAssessmentId] = useState<number | null>(null);

  const typeLabel: Record<string, string> = {
    online_consultation: "Teleconsulta — CapilCare",
    presential_consultation: "Consulta Presencial — Clínica",
    annual_plan: "Plano Anual — Acompanhamento",
  };

  const statusColor: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
    confirmed: "bg-green-100 text-green-700 border-green-200",
    completed: "bg-blue-100 text-blue-700 border-blue-200",
    cancelled: "bg-red-100 text-red-700 border-red-200",
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-foreground">Gerenciar Consultas</h2>
        <p className="text-muted-foreground text-sm">Confirme, atualize e gerencie todas as consultas.</p>
      </div>

      {appointments.isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Carregando...</div>
      ) : appointments.data?.length === 0 ? (
        <Card className="border-border">
          <CardContent className="py-16 text-center">
            <Calendar className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
            <h3 className="font-serif text-lg font-semibold text-foreground mb-2">Nenhuma consulta</h3>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {appointments.data?.map(appt => (
            <Card key={appt.id} className="border-border">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="font-medium text-foreground">{typeLabel[appt.type] ?? appt.type}</div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(appt.scheduledAt).toLocaleDateString("pt-BR", {
                        weekday: "long", day: "2-digit", month: "long", year: "numeric",
                        hour: "2-digit", minute: "2-digit"
                      })}
                    </div>
                    {appt.notes && (
                      <div className="text-xs text-muted-foreground mt-1 italic">"{appt.notes}"</div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex gap-1.5">
                      <Badge variant="outline" className={`${appt.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-orange-50 text-orange-600 border-orange-100'} text-[10px] uppercase tracking-wider font-bold`}>
                        {appt.paymentStatus === 'paid' ? 'Pago' : 'Pendente'}
                      </Badge>
                      <Badge className={`${statusColor[appt.status]} border text-xs`}>
                        {appt.status === "pending" ? "Aguardando" : appt.status === "confirmed" ? "Confirmada" : appt.status === "completed" ? "Concluída" : "Cancelada"}
                      </Badge>
                    </div>
                    {appt.assessmentId && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-primary gap-1 h-7 px-2 hover:bg-primary/10"
                        onClick={() => setViewAssessmentId(appt.assessmentId!)}
                      >
                        <ClipboardList className="w-3 h-3" /> Ver Avaliação
                      </Button>
                    )}
                  </div>
                </div>

                {appt.status === "pending" && (
                  <div className="space-y-2">
                    <input
                      className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                      placeholder="Link da videochamada (opcional)"
                      value={meetingLink[appt.id] ?? ""}
                      onChange={e => setMeetingLink(prev => ({ ...prev, [appt.id]: e.target.value }))}
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="bg-green-600 text-white hover:bg-green-700 gap-1"
                        onClick={() => updateStatus.mutate({ id: appt.id, status: "confirmed", meetingLink: meetingLink[appt.id] })}
                        disabled={updateStatus.isPending}
                      >
                        <CheckCircle className="w-3 h-3" /> Confirmar
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-red-300 text-red-600 hover:bg-red-50 gap-1"
                        onClick={() => updateStatus.mutate({ id: appt.id, status: "cancelled" })}
                        disabled={updateStatus.isPending}
                      >
                        <X className="w-3 h-3" /> Cancelar
                      </Button>
                    </div>
                  </div>
                )}

                {appt.status === "confirmed" && (
                  <Button
                    size="sm"
                    className="bg-blue-600 text-white hover:bg-blue-700 gap-1"
                    onClick={() => updateStatus.mutate({ id: appt.id, status: "completed" })}
                    disabled={updateStatus.isPending}
                  >
                    <CheckCircle className="w-3 h-3" /> Marcar como Concluída
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {viewAssessmentId && (
        <AssessmentModal
          assessmentId={viewAssessmentId}
          onClose={() => setViewAssessmentId(null)}
        />
      )}
    </div>
  );
}

function PatientsManagement() {
  const patients = trpc.patients.list.useQuery();
  const [selectedPatient, setSelectedPatient] = useState<number | null>(null);
  const [showPrescriptionForm, setShowPrescriptionForm] = useState(false);
  const [showExamForm, setShowExamForm] = useState(false);

  const consultations = trpc.consultations.myConsultations.useQuery();

  const createPrescription = trpc.prescriptions.create.useMutation({
    onSuccess: () => { toast.success("Receita emitida!"); setShowPrescriptionForm(false); },
    onError: () => toast.error("Erro ao emitir receita."),
  });

  const requestExam = trpc.exams.requestExam.useMutation({
    onSuccess: () => { toast.success("Pedido de exame enviado!"); setShowExamForm(false); },
    onError: () => toast.error("Erro ao solicitar exame."),
  });

  const [rxMeds, setRxMeds] = useState([{ name: "", dosage: "", instructions: "", duration: "" }]);
  const [rxInstructions, setRxInstructions] = useState("");
  const [examList, setExamList] = useState([{ name: "", instructions: "" }]);
  const [examNotes, setExamNotes] = useState("");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-foreground">Pacientes</h2>
        <p className="text-muted-foreground text-sm">Lista de todos os pacientes cadastrados.</p>
      </div>

      {patients.isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Carregando...</div>
      ) : patients.data?.length === 0 ? (
        <Card className="border-border">
          <CardContent className="py-16 text-center">
            <Users className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
            <h3 className="font-serif text-lg font-semibold text-foreground mb-2">Nenhum paciente</h3>
            <p className="text-muted-foreground text-sm">Os pacientes aparecerão aqui após o cadastro.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {patients.data?.map(patient => (
            <Card key={patient.id} className="border-border">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="font-bold text-primary text-sm">
                        {patient.name?.charAt(0)?.toUpperCase() ?? "P"}
                      </span>
                    </div>
                    <div>
                      <div className="font-medium text-foreground">{patient.name ?? "Paciente"}</div>
                      <div className="text-sm text-muted-foreground">{patient.email ?? ""}</div>
                      <div className="text-xs text-muted-foreground">
                        Cadastrado em {new Date(patient.createdAt).toLocaleDateString("pt-BR")}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {/* Prescription Dialog */}
                    <Dialog open={showPrescriptionForm && selectedPatient === patient.id} onOpenChange={(open) => { setShowPrescriptionForm(open); if (open) setSelectedPatient(patient.id); }}>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="outline" className="border-primary text-primary gap-1">
                          <Pill className="w-3 h-3" /> Receita
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg">
                        <DialogHeader>
                          <DialogTitle className="font-serif">Emitir Receita Digital</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="text-sm text-muted-foreground">Paciente: <strong>{patient.name}</strong></div>

                          {rxMeds.map((med, i) => (
                            <div key={i} className="p-3 bg-muted/40 rounded-lg space-y-2">
                              <div className="text-xs font-medium text-foreground">Medicamento {i + 1}</div>
                              <input className="w-full px-3 py-1.5 rounded border border-input bg-background text-sm" placeholder="Nome do medicamento" value={med.name} onChange={e => { const m = [...rxMeds]; m[i].name = e.target.value; setRxMeds(m); }} />
                              <input className="w-full px-3 py-1.5 rounded border border-input bg-background text-sm" placeholder="Dosagem (ex: 1mg/dia)" value={med.dosage} onChange={e => { const m = [...rxMeds]; m[i].dosage = e.target.value; setRxMeds(m); }} />
                              <input className="w-full px-3 py-1.5 rounded border border-input bg-background text-sm" placeholder="Instruções de uso" value={med.instructions} onChange={e => { const m = [...rxMeds]; m[i].instructions = e.target.value; setRxMeds(m); }} />
                              <input className="w-full px-3 py-1.5 rounded border border-input bg-background text-sm" placeholder="Duração (ex: 6 meses)" value={med.duration} onChange={e => { const m = [...rxMeds]; m[i].duration = e.target.value; setRxMeds(m); }} />
                            </div>
                          ))}

                          <Button size="sm" variant="outline" onClick={() => setRxMeds([...rxMeds, { name: "", dosage: "", instructions: "", duration: "" }])}>
                            <Plus className="w-3 h-3 mr-1" /> Adicionar medicamento
                          </Button>

                          <textarea className="w-full px-3 py-2 rounded border border-input bg-background text-sm resize-none" rows={3} placeholder="Instruções gerais (opcional)" value={rxInstructions} onChange={e => setRxInstructions(e.target.value)} />

                          <Button
                            className="w-full bg-primary text-primary-foreground gap-2"
                            disabled={createPrescription.isPending || rxMeds.some(m => !m.name)}
                            onClick={() => {
                              const consult = consultations.data?.[0];
                              if (!consult) { toast.error("Nenhuma consulta encontrada para este paciente."); return; }
                              createPrescription.mutate({
                                patientId: patient.id,
                                consultationId: consult.id,
                                medications: rxMeds,
                                instructions: rxInstructions || undefined,
                              });
                            }}
                          >
                            <Send className="w-4 h-4" />
                            {createPrescription.isPending ? "Emitindo..." : "Emitir Receita"}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>

                    {/* Exam Request Dialog */}
                    <Dialog open={showExamForm && selectedPatient === patient.id} onOpenChange={(open) => { setShowExamForm(open); if (open) setSelectedPatient(patient.id); }}>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="outline" className="border-blue-400 text-blue-600 gap-1">
                          <TestTube className="w-3 h-3" /> Exames
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg">
                        <DialogHeader>
                          <DialogTitle className="font-serif">Solicitar Exames</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="text-sm text-muted-foreground">Paciente: <strong>{patient.name}</strong></div>

                          {examList.map((exam, i) => (
                            <div key={i} className="p-3 bg-muted/40 rounded-lg space-y-2">
                              <div className="text-xs font-medium text-foreground">Exame {i + 1}</div>
                              <input className="w-full px-3 py-1.5 rounded border border-input bg-background text-sm" placeholder="Nome do exame" value={exam.name} onChange={e => { const ex = [...examList]; ex[i].name = e.target.value; setExamList(ex); }} />
                              <input className="w-full px-3 py-1.5 rounded border border-input bg-background text-sm" placeholder="Instruções (opcional)" value={exam.instructions} onChange={e => { const ex = [...examList]; ex[i].instructions = e.target.value; setExamList(ex); }} />
                            </div>
                          ))}

                          <Button size="sm" variant="outline" onClick={() => setExamList([...examList, { name: "", instructions: "" }])}>
                            <Plus className="w-3 h-3 mr-1" /> Adicionar exame
                          </Button>

                          <textarea className="w-full px-3 py-2 rounded border border-input bg-background text-sm resize-none" rows={2} placeholder="Observações gerais (opcional)" value={examNotes} onChange={e => setExamNotes(e.target.value)} />

                          <Button
                            className="w-full bg-primary text-primary-foreground gap-2"
                            disabled={requestExam.isPending || examList.some(e => !e.name)}
                            onClick={() => {
                              const consult = consultations.data?.[0];
                              if (!consult) { toast.error("Nenhuma consulta encontrada para este paciente."); return; }
                              requestExam.mutate({
                                patientId: patient.id,
                                consultationId: consult.id,
                                exams: examList,
                                notes: examNotes || undefined,
                              });
                            }}
                          >
                            <Send className="w-4 h-4" />
                            {requestExam.isPending ? "Enviando..." : "Solicitar Exames"}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function DoctorNotifications() {
  const notifs = trpc.notifications.myNotifications.useQuery();
  const markAllRead = trpc.notifications.markAllRead.useMutation({ onSuccess: () => notifs.refetch() });
  const markRead = trpc.notifications.markRead.useMutation({ onSuccess: () => notifs.refetch() });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl font-bold text-foreground">Notificações</h2>
          <p className="text-muted-foreground text-sm">Alertas de novos pacientes e exames.</p>
        </div>
        {notifs.data?.some(n => !n.read) && (
          <Button variant="outline" size="sm" onClick={() => markAllRead.mutate()}>
            Marcar todas como lidas
          </Button>
        )}
      </div>

      {notifs.data?.length === 0 ? (
        <Card className="border-border">
          <CardContent className="py-16 text-center">
            <Bell className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
            <h3 className="font-serif text-lg font-semibold text-foreground mb-2">Nenhuma notificação</h3>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {notifs.data?.map(notif => (
            <Card key={notif.id} className={`border-border ${!notif.read ? "bg-primary/5 border-primary/20" : ""}`}>
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Bell className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-medium text-sm text-foreground">{notif.title}</div>
                      {!notif.read && (
                        <button onClick={() => markRead.mutate({ id: notif.id })} className="text-xs text-primary hover:underline flex-shrink-0">
                          Lida
                        </button>
                      )}
                    </div>
                    {notif.message && <div className="text-xs text-muted-foreground mt-0.5">{notif.message}</div>}
                    <div className="text-xs text-muted-foreground/60 mt-1">
                      {new Date(notif.createdAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                  {!notif.read && <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-2" />}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DoctorDashboard() {
  const { user, loading, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground text-sm">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="border-border max-w-sm w-full mx-4">
          <CardContent className="p-8 text-center">
            <User className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
            <h2 className="font-serif text-xl font-bold text-foreground mb-2">Acesso restrito</h2>
            <p className="text-muted-foreground text-sm mb-6">Esta área é exclusiva para médicos administradores.</p>
            <Link href="/">
              <Button className="w-full bg-primary text-primary-foreground">Voltar ao início</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const tabContent: Record<string, React.ReactNode> = {
    overview: <DoctorOverview />,
    appointments: <AppointmentsManagement />,
    patients: <PatientsManagement />,
    prescriptions: <div className="text-muted-foreground text-sm p-4">Visualize as receitas emitidas na seção de pacientes.</div>,
    exams: <div className="text-muted-foreground text-sm p-4">Solicite exames diretamente na seção de pacientes.</div>,
    notifications: <DoctorNotifications />,
  };

  return (
    <div className="min-h-screen flex bg-background">
      <DoctorSidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 p-8 overflow-auto">
        <div className="max-w-4xl">
          {tabContent[activeTab]}
        </div>
      </main>
    </div>
  );
}
