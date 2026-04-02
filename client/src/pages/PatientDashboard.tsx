import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import {
  Calendar,
  FileText,
  Upload,
  Bell,
  User,
  Home,
  LogOut,
  Brain,
  Pill,
  Plus,
  Search,
  ClipboardList,
  TestTube,
  CheckCircle,
  Clock,
  AlertCircle,
  ChevronRight,
  Download,
} from "lucide-react";
import { useState, useRef } from "react";
import { toast } from "sonner";
import { Streamdown } from "streamdown";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

function Sidebar({ activeTab, setActiveTab }: { activeTab: string; setActiveTab: (t: string) => void }) {
  const { user, logout } = useAuth();
  const notifs = trpc.notifications.myNotifications.useQuery();
  const unread = notifs.data?.filter(n => !n.read).length ?? 0;

  const items = [
    { id: "overview", label: "Visão Geral", icon: Home },
    { id: "appointments", label: "Consultas", icon: Calendar },
    { id: "assessments", label: "Minhas Avaliações", icon: Search },
    { id: "prescriptions", label: "Receitas", icon: Pill },
    { id: "exams", label: "Exames", icon: TestTube },
    { id: "notifications", label: "Notificações", icon: Bell, badge: unread },
    { id: "profile", label: "Perfil", icon: User },
  ];

  return (
    <aside className="w-64 bg-sidebar min-h-screen flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-sidebar-border">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-sidebar-primary/20 flex items-center justify-center">
            <span className="text-sidebar-primary font-bold text-sm">CC</span>
          </div>
          <span className="font-serif font-semibold text-lg text-sidebar-foreground">CapilCare</span>
        </Link>
      </div>

      {/* User info */}
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-sidebar-accent flex items-center justify-center">
            <span className="text-sidebar-accent-foreground font-semibold text-sm">
              {user?.name?.charAt(0)?.toUpperCase() ?? "P"}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-sidebar-foreground truncate">{user?.name ?? "Paciente"}</div>
            <div className="text-xs text-sidebar-foreground/60 truncate">{user?.email ?? ""}</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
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

      {/* Bottom actions */}
      <div className="p-3 border-t border-sidebar-border space-y-1">
        <Link href="/avaliacao">
          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors">
            <Brain className="w-4 h-4" />
            Nova Avaliação
          </button>
        </Link>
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

function OverviewTab() {
  const appointments = trpc.appointments.myAppointments.useQuery();
  const prescriptions = trpc.prescriptions.myPrescriptions.useQuery();
  const examRequests = trpc.exams.myExamRequests.useQuery();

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

  const typeLabel: Record<string, string> = {
    online_consultation: "Teleconsulta — CapilCare",
    presential_consultation: "Consulta Presencial — Clínica",
    annual_plan: "Plano Anual — Acompanhamento",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-foreground mb-1">Bem-vindo à sua área</h1>
        <p className="text-muted-foreground text-sm">Acompanhe seu tratamento capilar em um só lugar.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Consultas", value: appointments.data?.length ?? 0, icon: Calendar, color: "text-primary" },
          { label: "Receitas", value: prescriptions.data?.length ?? 0, icon: Pill, color: "text-emerald-600" },
          { label: "Exames", value: examRequests.data?.length ?? 0, icon: TestTube, color: "text-blue-600" },
        ].map((stat, i) => (
          <Card key={i} className="border-border">
            <CardContent className="p-4 text-center">
              <stat.icon className={`w-6 h-6 ${stat.color} mx-auto mb-2`} />
              <div className="text-2xl font-bold font-serif text-foreground">{stat.value}</div>
              <div className="text-xs text-muted-foreground">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent appointments */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="font-serif text-lg flex items-center justify-between">
            Próximas Consultas
            <Link href="/agendar">
              <Button size="sm" variant="outline" className="gap-1 text-xs">
                <Plus className="w-3 h-3" /> Agendar
              </Button>
            </Link>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {appointments.data?.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              <Calendar className="w-8 h-8 mx-auto mb-2 opacity-40" />
              Nenhuma consulta agendada.
              <div className="mt-2">
                <Link href="/agendar">
                  <Button size="sm" className="bg-primary text-primary-foreground">Agendar agora</Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {appointments.data?.slice(0, 3).map(appt => (
                <div key={appt.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/40">
                  <div>
                    <div className="text-sm font-medium text-foreground">{typeLabel[appt.type] ?? appt.type}</div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(appt.scheduledAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                  <Badge className={`${statusColor[appt.status]} border-0 text-xs`}>
                    {statusLabel[appt.status]}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-4">
        <Link href="/avaliacao">
          <Card className="border-border hover:border-primary/40 transition-colors cursor-pointer group">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <Brain className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="text-sm font-medium text-foreground">Nova Avaliação</div>
                <div className="text-xs text-muted-foreground">Avaliação com IA</div>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/agendar">
          <Card className="border-border hover:border-primary/40 transition-colors cursor-pointer group">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent/15 flex items-center justify-center group-hover:bg-accent/25 transition-colors">
                <Calendar className="w-5 h-5 text-accent-foreground" />
              </div>
              <div>
                <div className="text-sm font-medium text-foreground">Agendar Consulta</div>
                <div className="text-xs text-muted-foreground">Online ou presencial</div>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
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
    <Dialog open={true} onOpenChange={(open: boolean) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-primary" />
            Minha Avaliação Capilar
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
                  {assessment.recommendation === "medication" ? "Tratamento" : assessment.recommendation === "transplant" ? "Transplante" : "Consulta"}
                </Badge>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-foreground mb-2">Resultados da sua análise</h4>
              <div className="prose prose-sm max-w-none text-muted-foreground bg-muted/10 p-4 rounded-xl">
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

function AppointmentsTab() {
  const appointments = trpc.appointments.myAppointments.useQuery();
  const [viewAssessmentId, setViewAssessmentId] = useState<number | null>(null);

  const statusColor: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
    confirmed: "bg-green-100 text-green-700 border-green-200",
    completed: "bg-blue-100 text-blue-700 border-blue-200",
    cancelled: "bg-red-100 text-red-700 border-red-200",
  };

  const statusLabel: Record<string, string> = {
    pending: "Aguardando confirmação",
    confirmed: "Confirmada",
    completed: "Concluída",
    cancelled: "Cancelada",
  };

  const typeLabel: Record<string, string> = {
    online_consultation: "Teleconsulta — CapilCare",
    presential_consultation: "Consulta Presencial — Clínica",
    annual_plan: "Plano Anual — Acompanhamento",
  };

  const typeIcon: Record<string, React.ReactNode> = {
    online_medication: <Pill className="w-5 h-5 text-emerald-600" />,
    online_transplant: <Calendar className="w-5 h-5 text-blue-600" />,
    presential_transplant: <User className="w-5 h-5 text-primary" />,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl font-bold text-foreground">Minhas Consultas</h2>
          <p className="text-muted-foreground text-sm">Histórico e próximas consultas agendadas.</p>
        </div>
        <Link href="/agendar">
          <Button className="bg-primary text-primary-foreground gap-2">
            <Plus className="w-4 h-4" /> Agendar
          </Button>
        </Link>
      </div>

      {appointments.isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Carregando...</div>
      ) : appointments.data?.length === 0 ? (
        <Card className="border-border">
          <CardContent className="py-16 text-center">
            <Calendar className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
            <h3 className="font-serif text-lg font-semibold text-foreground mb-2">Nenhuma consulta</h3>
            <p className="text-muted-foreground text-sm mb-4">Agende sua primeira consulta com o especialista.</p>
            <Link href="/agendar">
              <Button className="bg-primary text-primary-foreground">Agendar Consulta</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {appointments.data?.map(appt => (
            <Card key={appt.id} className="border-border">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
                      {typeIcon[appt.type]}
                    </div>
                    <div>
                      <div className="font-medium text-foreground">{typeLabel[appt.type] ?? appt.type}</div>
                      <div className="text-sm text-muted-foreground mt-0.5">
                        {new Date(appt.scheduledAt).toLocaleDateString("pt-BR", {
                          weekday: "long", day: "2-digit", month: "long", year: "numeric",
                          hour: "2-digit", minute: "2-digit"
                        })}
                      </div>
                      {appt.notes && (
                        <div className="text-xs text-muted-foreground mt-1 italic">"{appt.notes}"</div>
                      )}
                      {appt.meetingLink && (
                        <a href={appt.meetingLink} target="_blank" rel="noreferrer"
                          className="text-xs text-primary hover:underline mt-1 flex items-center gap-1">
                          Acessar link da consulta <ChevronRight className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge className={`${statusColor[appt.status]} border text-xs flex-shrink-0`}>
                      {statusLabel[appt.status]}
                    </Badge>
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

function AssessmentsTab() {
  const assessments = trpc.assessment.myAssessments.useQuery();
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const gradeColor = (grade: number) => {
    if (grade <= 2) return "text-green-600";
    if (grade <= 4) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl font-bold text-foreground">Minhas Avaliações</h2>
          <p className="text-muted-foreground text-sm">Histórico de análises inteligentes do seu cabelo.</p>
        </div>
        <Link href="/avaliacao">
          <Button className="bg-primary text-primary-foreground gap-2">
            <Plus className="w-4 h-4" /> Nova Avaliação
          </Button>
        </Link>
      </div>

      {assessments.isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Carregando...</div>
      ) : assessments.data?.length === 0 ? (
        <Card className="border-border">
          <CardContent className="py-16 text-center">
            <Search className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
            <h3 className="font-serif text-lg font-semibold text-foreground mb-2">Nenhuma avaliação</h3>
            <p className="text-muted-foreground text-sm mb-4">Faça sua primeira avaliação inteligente hoje.</p>
            <Link href="/avaliacao">
              <Button className="bg-primary text-primary-foreground">Iniciar Avaliação</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {assessments.data?.map(assessment => (
            <Card key={assessment.id} className="border-border hover:border-primary/40 transition-colors cursor-pointer" onClick={() => setSelectedId(assessment.id)}>
              <CardContent className="p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl bg-muted flex flex-col items-center justify-center border-2 border-transparent`}>
                    <div className={`text-xl font-bold font-serif ${gradeColor(assessment.norwoodGrade ?? 0)}`}>{assessment.norwoodGrade}</div>
                    <div className="text-[8px] uppercase font-bold text-muted-foreground">Norwood</div>
                  </div>
                  <div>
                    <div className="font-medium text-foreground">Avaliação Capilar</div>
                    <div className="text-xs text-muted-foreground">
                      Realizada em {new Date(assessment.createdAt).toLocaleDateString("pt-BR")}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="capitalize">
                    {assessment.recommendation === "medication" ? "Tratamento" : assessment.recommendation === "transplant" ? "Transplante" : "Consulta"}
                  </Badge>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {selectedId && (
        <AssessmentModal
          assessmentId={selectedId}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}

function PrescriptionsTab() {
  const prescriptions = trpc.prescriptions.myPrescriptions.useQuery();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-foreground">Receitas Médicas</h2>
        <p className="text-muted-foreground text-sm">Receitas digitais emitidas pelo seu médico.</p>
      </div>

      {prescriptions.isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Carregando...</div>
      ) : prescriptions.data?.length === 0 ? (
        <Card className="border-border">
          <CardContent className="py-16 text-center">
            <Pill className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
            <h3 className="font-serif text-lg font-semibold text-foreground mb-2">Nenhuma receita</h3>
            <p className="text-muted-foreground text-sm">Suas receitas digitais aparecerão aqui após a consulta.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {prescriptions.data?.map(rx => {
            const meds = rx.medications as Array<{ name: string; dosage: string; instructions: string; duration: string }>;
            const isValid = rx.validUntil && new Date(rx.validUntil) > new Date();
            return (
              <Card key={rx.id} className="border-border">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-primary" />
                      <div>
                        <div className="font-semibold text-foreground">Receita Digital</div>
                        <div className="text-xs text-muted-foreground">
                          Emitida em {new Date(rx.createdAt).toLocaleDateString("pt-BR")}
                        </div>
                      </div>
                    </div>
                    <Badge className={isValid ? "bg-green-100 text-green-700 border-green-200" : "bg-red-100 text-red-700 border-red-200"}>
                      {isValid ? "Válida" : "Expirada"}
                    </Badge>
                  </div>

                  <div className="space-y-3">
                    {meds.map((med, i) => (
                      <div key={i} className="bg-muted/40 rounded-lg p-3">
                        <div className="font-medium text-foreground text-sm">{med.name}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{med.dosage} — {med.instructions}</div>
                        <div className="text-xs text-muted-foreground">Duração: {med.duration}</div>
                      </div>
                    ))}
                  </div>

                  {rx.instructions && (
                    <div className="mt-4 p-3 bg-primary/5 rounded-lg border border-primary/10">
                      <div className="text-xs font-medium text-primary mb-1">Instruções do médico</div>
                      <div className="text-sm text-foreground">{rx.instructions}</div>
                    </div>
                  )}

                  {rx.validUntil && (
                    <div className="mt-3 text-xs text-muted-foreground">
                      Válida até: {new Date(rx.validUntil).toLocaleDateString("pt-BR")}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ExamsTab() {
  const examRequests = trpc.exams.myExamRequests.useQuery();
  const uploadResult = trpc.exams.uploadResult.useMutation({
    onSuccess: () => {
      toast.success("Resultado enviado com sucesso!");
      examRequests.refetch();
    },
    onError: () => toast.error("Erro ao enviar resultado. Tente novamente."),
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingFor, setUploadingFor] = useState<number | null>(null);

  const handleFileUpload = async (examRequestId: number, file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Arquivo muito grande. Máximo 10MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(",")[1];
      uploadResult.mutate({
        examRequestId,
        fileName: file.name,
        fileData: base64,
        mimeType: file.type,
      });
    };
    reader.readAsDataURL(file);
  };

  const statusColor: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    uploaded: "bg-green-100 text-green-700",
    reviewed: "bg-blue-100 text-blue-700",
  };

  const statusLabel: Record<string, string> = {
    pending: "Aguardando envio",
    uploaded: "Resultado enviado",
    reviewed: "Revisado pelo médico",
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-foreground">Pedidos de Exames</h2>
        <p className="text-muted-foreground text-sm">Exames solicitados pelo médico e seus resultados.</p>
      </div>

      {examRequests.isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Carregando...</div>
      ) : examRequests.data?.length === 0 ? (
        <Card className="border-border">
          <CardContent className="py-16 text-center">
            <TestTube className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
            <h3 className="font-serif text-lg font-semibold text-foreground mb-2">Nenhum pedido de exame</h3>
            <p className="text-muted-foreground text-sm">Os pedidos de exames do médico aparecerão aqui.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {examRequests.data?.map(req => {
            const exams = req.exams as Array<{ name: string; instructions?: string }>;
            return (
              <Card key={req.id} className="border-border">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <TestTube className="w-5 h-5 text-primary" />
                      <div>
                        <div className="font-semibold text-foreground">Pedido de Exames</div>
                        <div className="text-xs text-muted-foreground">
                          Solicitado em {new Date(req.createdAt).toLocaleDateString("pt-BR")}
                        </div>
                      </div>
                    </div>
                    <Badge className={`${statusColor[req.status]} border-0 text-xs`}>
                      {statusLabel[req.status]}
                    </Badge>
                  </div>

                  <div className="space-y-2 mb-4">
                    {exams.map((exam, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                        <div>
                          <span className="font-medium text-foreground">{exam.name}</span>
                          {exam.instructions && (
                            <div className="text-xs text-muted-foreground">{exam.instructions}</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {req.notes && (
                    <div className="mb-4 p-3 bg-muted/40 rounded-lg text-sm text-muted-foreground italic">
                      "{req.notes}"
                    </div>
                  )}

                  {req.status === "pending" && (
                    <div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file && uploadingFor !== null) {
                            handleFileUpload(uploadingFor, file);
                          }
                        }}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-primary text-primary gap-2"
                        disabled={uploadResult.isPending}
                        onClick={() => {
                          setUploadingFor(req.id);
                          fileInputRef.current?.click();
                        }}
                      >
                        <Upload className="w-4 h-4" />
                        {uploadResult.isPending && uploadingFor === req.id ? "Enviando..." : "Enviar Resultado"}
                      </Button>
                    </div>
                  )}

                  {req.status === "uploaded" && (
                    <div className="flex items-center gap-2 text-sm text-green-600">
                      <CheckCircle className="w-4 h-4" />
                      Resultado enviado com sucesso. Aguardando revisão do médico.
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function NotificationsTab() {
  const notifs = trpc.notifications.myNotifications.useQuery();
  const markRead = trpc.notifications.markRead.useMutation({ onSuccess: () => notifs.refetch() });
  const markAllRead = trpc.notifications.markAllRead.useMutation({ onSuccess: () => notifs.refetch() });

  const typeIcon: Record<string, React.ReactNode> = {
    appointment: <Calendar className="w-4 h-4 text-blue-500" />,
    exam_request: <TestTube className="w-4 h-4 text-orange-500" />,
    exam_result: <Upload className="w-4 h-4 text-green-500" />,
    prescription: <Pill className="w-4 h-4 text-purple-500" />,
    general: <Bell className="w-4 h-4 text-gray-500" />,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl font-bold text-foreground">Notificações</h2>
          <p className="text-muted-foreground text-sm">Alertas e atualizações do seu tratamento.</p>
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
            <p className="text-muted-foreground text-sm">Você será notificado sobre consultas, exames e receitas.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {notifs.data?.map(notif => (
            <Card
              key={notif.id}
              className={`border-border transition-colors ${!notif.read ? "bg-primary/5 border-primary/20" : ""}`}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0 mt-0.5">
                    {typeIcon[notif.type]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-medium text-sm text-foreground">{notif.title}</div>
                      {!notif.read && (
                        <button
                          onClick={() => markRead.mutate({ id: notif.id })}
                          className="text-xs text-primary hover:underline flex-shrink-0"
                        >
                          Marcar como lida
                        </button>
                      )}
                    </div>
                    {notif.message && (
                      <div className="text-xs text-muted-foreground mt-0.5">{notif.message}</div>
                    )}
                    <div className="text-xs text-muted-foreground/60 mt-1">
                      {new Date(notif.createdAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                  {!notif.read && (
                    <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-2" />
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function ProfileTab() {
  const { user } = useAuth();
  const updateProfile = trpc.profile.update.useMutation({
    onSuccess: () => toast.success("Perfil atualizado!"),
  });

  const [phone, setPhone] = useState(user?.phone ?? "");
  const [dob, setDob] = useState(user?.dateOfBirth ?? "");
  const [gender, setGender] = useState<"male" | "female" | "other" | "">(
    (user?.gender as "male" | "female" | "other") ?? ""
  );

  return (
    <div className="space-y-6 max-w-lg">
      <div>
        <h2 className="font-serif text-2xl font-bold text-foreground">Meu Perfil</h2>
        <p className="text-muted-foreground text-sm">Informações pessoais e de contato.</p>
      </div>

      <Card className="border-border">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-2xl font-bold text-primary">{user?.name?.charAt(0)?.toUpperCase() ?? "P"}</span>
            </div>
            <div>
              <div className="font-semibold text-foreground text-lg">{user?.name}</div>
              <div className="text-sm text-muted-foreground">{user?.email}</div>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">Telefone</label>
            <input
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="(11) 99999-9999"
              value={phone}
              onChange={e => setPhone(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">Data de Nascimento</label>
            <input
              type="date"
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              value={dob}
              onChange={e => setDob(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">Sexo</label>
            <select
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              value={gender}
              onChange={e => setGender(e.target.value as "male" | "female" | "other")}
            >
              <option value="">Selecione</option>
              <option value="male">Masculino</option>
              <option value="female">Feminino</option>
              <option value="other">Outro</option>
            </select>
          </div>

          <Button
            className="w-full bg-primary text-primary-foreground"
            onClick={() => updateProfile.mutate({ phone, dateOfBirth: dob, gender: gender || undefined })}
            disabled={updateProfile.isPending}
          >
            {updateProfile.isPending ? "Salvando..." : "Salvar Alterações"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PatientDashboard() {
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

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="border-border max-w-sm w-full mx-4">
          <CardContent className="p-8 text-center">
            <User className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
            <h2 className="font-serif text-xl font-bold text-foreground mb-2">Acesso restrito</h2>
            <p className="text-muted-foreground text-sm mb-6">Faça login para acessar sua área do paciente.</p>
            <a href={getLoginUrl()}>
              <Button className="w-full bg-primary text-primary-foreground">Fazer Login</Button>
            </a>
          </CardContent>
        </Card>
      </div>
    );
  }

  const tabContent: Record<string, React.ReactNode> = {
    overview: <OverviewTab />,
    appointments: <AppointmentsTab />,
    assessments: <AssessmentsTab />,
    prescriptions: <PrescriptionsTab />,
    exams: <ExamsTab />,
    notifications: <NotificationsTab />,
    profile: <ProfileTab />,
  };

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 p-8 overflow-auto">
        <div className="max-w-3xl">
          {tabContent[activeTab]}
        </div>
      </main>
    </div>
  );
}
