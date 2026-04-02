import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Link, useLocation } from "wouter";
import {
  Video,
  MapPin,
  Pill,
  Scissors,
  Calendar,
  Clock,
  CheckCircle,
  ChevronLeft,
  Home,
  User,
  ArrowRight,
  TrendingUp,
  Star,
  ShieldCheck,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

type ConsultationType = "online_consultation" | "presential_consultation" | "annual_plan";

const consultationTypes = [
  {
    id: "online_consultation" as ConsultationType,
    label: "CONVENIÊNCIA",
    title: "Consulta Online",
    pricePrefix: "R$",
    price: "490",
    priceSuffix: "/online",
    description: "Avaliação completa para tratamento capilar ou transplante, sem sair de casa.",
    features: [
      "Avaliação do couro cabeludo por vídeo",
      "Análise de histórico e perda de cabelo",
      "Plano de tratamento ou transplante",
      "Receita digital + pedido de exames",
      "Retorno em 30 dias incluso"
    ],
    buttonText: "Agendar Online",
    icon: Video,
    highlight: false,
  },
  {
    id: "presential_consultation" as ConsultationType,
    label: "MAIS COMPLETA",
    title: "Consulta Presencial",
    pricePrefix: "R$",
    price: "890",
    priceSuffix: "/presencial",
    description: "Ideal para quem deseja uma experiência personalizada com avaliação detalhada na clínica.",
    features: [
      "Avaliação detalhada presencial",
      "Análise técnica da área doadora",
      "Planejamento cirúrgico completo",
      "Suporte exclusivo direto na clínica",
      "Equipamentos de ponta para análise"
    ],
    buttonText: "Agendar Presencial",
    icon: MapPin,
    highlight: true,
  },
  {
    id: "annual_plan" as ConsultationType,
    label: "CONTINUIDADE",
    title: "Plano Anual",
    pricePrefix: "R$",
    price: "999",
    priceSuffix: "/ano",
    description: "Acompanhamento contínuo e completo para controle do tratamento ao longo do tempo.",
    features: [
      "4 consultas online no ano",
      "Monitoramento fotográfico mensal",
      "Ajuste de protocolo quando necessário",
      "Suporte via chat prioritário",
      "Acesso completo à plataforma"
    ],
    buttonText: "Escolher Plano",
    icon: TrendingUp,
    highlight: false,
  },
];

const timeSlots = [
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30",
  "11:00", "11:30", "14:00", "14:30", "15:00", "15:30",
  "16:00", "16:30", "17:00", "17:30",
];

function getNextDays(count: number) {
  const days = [];
  const now = new Date();
  let added = 0;
  let offset = 1;
  while (added < count) {
    const d = new Date(now);
    d.setDate(now.getDate() + offset);
    const dow = d.getDay();
    if (dow !== 0 && dow !== 6) { // skip weekends
      days.push(d);
      added++;
    }
    offset++;
  }
  return days;
}

export default function Scheduling() {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();

  const [step, setStep] = useState(1); // 1=type, 2=date, 3=confirm, 4=done

  // Read URL parameters
  const searchParams = new URLSearchParams(window.location.search);
  const initialType = searchParams.get("type") as ConsultationType | null;
  const assessmentId = searchParams.get("assessmentId") ? parseInt(searchParams.get("assessmentId")!) : undefined;

  const [selectedType, setSelectedType] = useState<ConsultationType | null>(initialType);
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [notes, setNotes] = useState("");

  const schedule = trpc.appointments.schedule.useMutation({
    onSuccess: (data) => {
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        setStep(4);
        toast.success("Consulta agendada com sucesso!");
      }
    },
    onError: () => toast.error("Erro ao agendar. Tente novamente."),
  });

  const days = getNextDays(14);
  const selectedTypeData = consultationTypes.find(t => t.id === selectedType);

  const handleConfirm = () => {
    if (!selectedType || !selectedDay || !selectedTime) return;
    const scheduledAt = new Date(selectedDay);
    const [h, m] = selectedTime.split(":").map(Number);
    scheduledAt.setHours(h, m, 0, 0);
    schedule.mutate({
      type: selectedType as any,
      scheduledAt: scheduledAt.toISOString(),
      notes: notes || undefined,
      assessmentId
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20">
      {/* Header */}
      <div className="bg-white border-b border-border sticky top-0 z-10">
        <div className="container flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <Home className="w-4 h-4" />
            <span className="text-sm">CapilCare</span>
          </Link>
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            <span className="font-serif font-semibold text-foreground">Agendar Consulta</span>
          </div>
          <div className="w-24" />
        </div>
        {/* Progress */}
        <div className="container pb-3">
          <div className="flex gap-4 max-w-xl mx-auto">
            {["Escolha", "Horário", "Confirmar"].map((label, i) => (
              <div key={i} className="flex items-center gap-2 flex-1">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 transition-all duration-300
                  ${step > i + 1 ? "bg-primary text-primary-foreground" : step === i + 1 ? "bg-primary text-primary-foreground shadow-md ring-2 ring-primary/20" : "bg-muted text-muted-foreground"}`}>
                  {step > i + 1 ? <CheckCircle className="w-3 h-3" /> : i + 1}
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${step >= i + 1 ? "text-foreground" : "text-muted-foreground"}`}>{label}</span>
                {i < 2 && <div className={`flex-1 h-0.5 rounded-full ${step > i + 1 ? "bg-primary" : "bg-muted"}`} />}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container py-16 px-4 md:px-6">
        <AnimatePresence mode="wait">

          {/* Step 1: Type selection */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -10 }}
              className="max-w-5xl mx-auto"
            >
              <div className="text-center mb-10">
                <h2 className="font-serif text-2xl font-bold text-foreground mb-3">Selecione a melhor modalidade para você</h2>
                <div className="w-12 h-1 bg-primary/20 mx-auto rounded-full" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-4 items-stretch">
                {consultationTypes.map(type => {
                  const isSelected = selectedType === type.id;
                  const isHighlighted = isSelected || (selectedType === null && type.highlight);

                  return (
                    <div
                      key={type.id}
                      onClick={() => setSelectedType(type.id)}
                      className={`relative flex flex-col p-6 text-left transition-all duration-500 rounded-[1.5rem] h-full cursor-pointer group
                        ${isHighlighted
                          ? "bg-primary text-primary-foreground shadow-2xl scale-105 z-10 md:-translate-y-4 ring-8 ring-primary/5 border-none"
                          : "bg-white border-2 border-border text-foreground hover:border-primary/30 hover:shadow-xl hover:-translate-y-1"}`}
                    >
                      {/* Badge/Label */}
                      <div className="mb-4 flex items-center justify-between">
                        <span className={`text-[9px] font-bold tracking-[0.2em] px-2.5 py-1 rounded-full uppercase
                          ${isHighlighted ? "bg-white/10 text-primary-foreground" : "bg-primary/5 text-primary"}`}>
                          {type.label}
                        </span>
                        {isSelected && (
                          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                            <CheckCircle className={`w-4 h-4 ${isHighlighted ? "text-secondary" : "text-primary"}`} />
                          </motion.div>
                        )}
                      </div>

                      {/* Title */}
                      <h3 className="font-serif text-2xl font-bold mb-3 leading-tight">
                        {type.title}
                      </h3>

                      {/* Price */}
                      <div className="flex items-start gap-1 mb-4">
                        <span className={`text-xs mt-1 font-bold ${isHighlighted ? "text-primary-foreground/80" : "text-primary"}`}>
                          {type.pricePrefix}
                        </span>
                        <span className="text-4xl font-serif font-bold tracking-tighter">
                          {type.price}
                        </span>
                        <span className={`text-[10px] mt-auto mb-1 font-medium ${isHighlighted ? "text-primary-foreground/60" : "text-muted-foreground"}`}>
                          {type.priceSuffix}
                        </span>
                      </div>

                      {/* Description */}
                      <p className={`text-xs leading-relaxed mb-6 min-h-[2.5rem]
                        ${isHighlighted ? "text-primary-foreground/90" : "text-muted-foreground"}`}>
                        {type.description}
                      </p>

                      {/* Features */}
                      <div className="space-y-3 mb-8 flex-1">
                        {type.features.map((feature, idx) => (
                          <div key={idx} className="flex items-start gap-2.5 group/item">
                            <CheckCircle className={`w-3 h-3 mt-0.5 flex-shrink-0 transition-transform duration-300 group-hover/item:scale-110
                              ${isHighlighted ? "text-secondary" : "text-primary"}`} />
                            <span className={`text-xs leading-tight font-medium
                              ${isHighlighted ? "text-primary-foreground" : "text-foreground/90"}`}>
                              {feature}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Action Button */}
                      <Button
                        onClick={(e) => {
                          e.stopPropagation(); // Prevent card re-selection
                          setSelectedType(type.id);
                          setStep(2);
                        }}
                        className={`w-full py-5 rounded-lg font-bold text-[11px] tracking-widest uppercase transition-all duration-300 text-center
                          ${isHighlighted
                            ? "bg-white text-primary hover:bg-neutral-100 shadow-xl"
                            : "bg-primary text-primary-foreground hover:bg-primary/90 shadow-md"}`}
                      >
                        {type.buttonText}
                      </Button>
                    </div>
                  );
                })}
              </div>

              <div className="mt-16 flex items-center justify-center gap-2 text-muted-foreground/60 text-[10px] font-bold tracking-[0.3em] uppercase">
                <ShieldCheck className="w-4 h-4" /> Atendimento médico especializado
              </div>
            </motion.div>
          )}

          {/* Step 2: Date & Time - keeping original refined UI */}
          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <button
                onClick={() => setStep(1)}
                className="flex items-center gap-2 text-muted-foreground hover:text-primary text-[10px] font-bold uppercase tracking-widest mb-12 transition-all group"
              >
                <ChevronLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" /> Voltar para modalidades
              </button>

              <div className="max-w-2xl mx-auto">
                <h2 className="font-serif text-4xl font-bold text-foreground mb-4">Escolha o seu horário</h2>
                <p className="text-muted-foreground mb-12 font-medium">Consulte a agenda e selecione o momento ideal.</p>

                {/* Day selection */}
                <div className="mb-12">
                  <div className="text-[10px] font-bold text-primary tracking-[0.1em] uppercase mb-6">Próximos dias disponíveis</div>
                  <div className="grid grid-cols-4 md:grid-cols-7 gap-3">
                    {days.map((day, i) => {
                      const isSelected = selectedDay?.toDateString() === day.toDateString();
                      return (
                        <button
                          key={i}
                          onClick={() => { setSelectedDay(day); setSelectedTime(null); }}
                          className={`p-4 rounded-2xl text-center transition-all duration-300 border-2
                            ${isSelected
                              ? "border-primary bg-primary text-primary-foreground shadow-xl shadow-primary/20 scale-105"
                              : "border-border bg-white hover:border-primary/40 text-foreground"}`}
                        >
                          <div className={`text-[10px] font-bold uppercase ${isSelected ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                            {day.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "")}
                          </div>
                          <div className="text-2xl font-serif font-bold my-1">{day.getDate()}</div>
                          <div className={`text-[10px] font-bold uppercase ${isSelected ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                            {day.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "")}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Time selection */}
                {selectedDay && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
                    <div className="text-[10px] font-bold text-primary tracking-[0.1em] uppercase mb-6">Horários disponíveis</div>
                    <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                      {timeSlots.map(time => (
                        <button
                          key={time}
                          onClick={() => setSelectedTime(time)}
                          className={`py-4 rounded-xl text-sm font-bold border-2 transition-all duration-300
                            ${selectedTime === time
                              ? "border-primary bg-primary text-primary-foreground shadow-lg"
                              : "border-border bg-white hover:border-primary/40 text-foreground"}`}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* Notes */}
                <div className="mb-12">
                  <div className="text-[10px] font-bold text-primary tracking-[0.1em] uppercase mb-4">Informações importantes (opcional)</div>
                  <textarea
                    className="w-full px-5 py-4 rounded-2xl border-2 border-border bg-white text-sm focus:outline-none focus:border-primary resize-none transition-all"
                    rows={4}
                    placeholder="Caso queira mencionar algo específico..."
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                  />
                </div>

                <div className="flex justify-between pt-8 border-t border-border">
                  <Button variant="ghost" onClick={() => setStep(1)} className="gap-2 text-muted-foreground font-bold text-xs uppercase tracking-widest">
                    <ChevronLeft className="w-4 h-4" /> Voltar
                  </Button>
                  <Button
                    className="bg-primary text-primary-foreground gap-3 px-12 py-8 rounded-full font-bold shadow-2xl shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-1 transition-all"
                    disabled={!selectedDay || !selectedTime}
                    onClick={() => {
                      if (!isAuthenticated) {
                        window.location.href = getLoginUrl();
                        return;
                      }
                      setStep(3);
                    }}
                  >
                    Seguir para Revisão <ArrowRight className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 3: Confirmation */}
          {step === 3 && selectedTypeData && selectedDay && selectedTime && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-2xl mx-auto"
            >
              <button
                onClick={() => setStep(2)}
                className="flex items-center gap-2 text-muted-foreground hover:text-primary text-[10px] font-bold uppercase tracking-widest mb-12 transition-all group"
              >
                <ChevronLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" /> Voltar
              </button>

              <h2 className="font-serif text-4xl font-bold text-foreground mb-4">Revisar Detalhes</h2>
              <p className="text-muted-foreground mb-12 font-medium">Confirme os dados do seu agendamento.</p>

              <Card className="border-none bg-white rounded-[2rem] shadow-2xl shadow-primary/5 overflow-hidden ring-1 ring-border">
                <CardContent className="p-10 space-y-10">
                  <div className="flex items-center gap-6 pb-10 border-b border-muted">
                    <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                      <selectedTypeData.icon className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-primary tracking-[0.1em] uppercase mb-1">{selectedTypeData.label}</div>
                      <div className="font-serif text-2xl font-bold text-foreground">{selectedTypeData.title}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-1">
                      <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Data Escolhida</div>
                      <div className="font-serif text-lg font-bold text-foreground">
                        {selectedDay.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" })}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Horário</div>
                      <div className="font-serif text-lg font-bold text-foreground">{selectedTime}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Investimento</div>
                      <div className="font-serif text-lg font-bold text-primary">{selectedTypeData.pricePrefix} {selectedTypeData.price} {selectedTypeData.priceSuffix}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Local</div>
                      <div className="font-serif text-lg font-bold text-foreground">
                        {selectedTypeData.id === "presential_consultation" ? "Presencial na Clínica" : "Online via Videochamada"}
                      </div>
                    </div>
                  </div>

                  {notes && (
                    <div className="pt-10 border-t border-muted">
                      <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-2">Suas notas</div>
                      <div className="text-muted-foreground italic text-sm leading-relaxed border-l-4 border-primary/20 pl-4 py-1">
                        {notes}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <div className="mt-12 space-y-4">
                <Button
                  className="bg-primary text-primary-foreground w-full py-9 rounded-2xl font-bold text-lg shadow-2xl shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-1 transition-all flex items-center justify-center gap-3"
                  onClick={handleConfirm}
                  disabled={schedule.isPending}
                >
                  {schedule.isPending ? "Confirmando Agendamento..." : "Finalizar Agendamento"}
                  {!schedule.isPending && <CheckCircle className="w-5 h-5 shadow-sm" />}
                </Button>
                <div className="text-center text-[10px] text-muted-foreground font-bold tracking-[0.1em] uppercase">
                  Ao agendar, você aceita nossos termos e condições
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 4: Success */}
          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-xl mx-auto text-center py-20"
            >
              <div className="relative inline-block mb-12">
                <div className="w-32 h-32 rounded-full bg-emerald-50 flex items-center justify-center mx-auto ring-1 ring-emerald-100">
                  <CheckCircle className="w-16 h-16 text-emerald-600" />
                </div>
                <div className="absolute -top-1 -right-1 bg-white rounded-full p-2 shadow-lg ring-1 ring-emerald-100">
                  <Star className="w-5 h-5 text-emerald-500 fill-emerald-500" />
                </div>
              </div>

              <Badge className="bg-emerald-50 text-emerald-700 border-none px-6 py-2 rounded-full font-bold tracking-widest text-[10px] mb-8">SUCESSO</Badge>

              <h2 className="font-serif text-5xl font-bold text-foreground mb-6">Agendado com Sucesso!</h2>
              <p className="text-muted-foreground text-lg mb-16 leading-relaxed font-medium">
                Sua consulta foi reservada. Você receberá um e-mail com as instruções e o link de acesso em instantes.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Link href="/paciente">
                  <Button className="w-full bg-primary text-primary-foreground py-8 rounded-2xl font-bold shadow-xl shadow-primary/10 hover:shadow-primary/30 transition-all flex items-center justify-center gap-3">
                    <User className="w-5 h-5" /> ÁREA DO PACIENTE
                  </Button>
                </Link>
                <Link href="/">
                  <Button variant="outline" className="w-full py-8 rounded-2xl font-bold border-border text-foreground hover:bg-neutral-50 transition-all">
                    PÁGINA INICIAL
                  </Button>
                </Link>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
