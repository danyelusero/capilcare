import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { trpc } from "@/lib/trpc";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  AlertCircle,
  Calendar,
  Video,
  Stethoscope,
  ArrowRight,
  Loader2,
  Home,
  ShieldCheck,
  SearchCheck,
  Clock,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Streamdown } from "streamdown";

const questions = [
  {
    id: "age",
    question: "Qual é a sua faixa etária?",
    subtitle: "A idade influencia diretamente o padrão e a progressão da calvície.",
    options: [
      { label: "18 a 25 anos", value: "18-25" },
      { label: "26 a 35 anos", value: "26-35" },
      { label: "36 a 45 anos", value: "36-45" },
      { label: "46 a 55 anos", value: "46-55" },
      { label: "Acima de 55 anos", value: "55+" },
    ],
  },
  {
    id: "duration",
    question: "Há quanto tempo você percebe a queda de cabelo?",
    subtitle: "O tempo de evolução ajuda a entender a progressão da alopecia.",
    options: [
      { label: "Menos de 1 ano", value: "less_1" },
      { label: "Entre 1 e 3 anos", value: "1_3" },
      { label: "Entre 3 e 5 anos", value: "3_5" },
      { label: "Mais de 5 anos", value: "more_5" },
      { label: "Desde a adolescência", value: "adolescence" },
    ],
  },
  {
    id: "pattern",
    question: "Onde você percebe maior perda de cabelo?",
    subtitle: "A localização da queda indica o padrão de alopecia androgenética.",
    options: [
      { label: "Apenas na entradas (têmporas)", value: "temples" },
      { label: "Topo da cabeça (coroa)", value: "crown" },
      { label: "Entradas e topo simultaneamente", value: "both" },
      { label: "Queda difusa por toda a cabeça", value: "diffuse" },
      { label: "Calvície quase total", value: "total" },
    ],
  },
  {
    id: "density",
    question: "Como você descreveria a densidade atual dos seus cabelos?",
    subtitle: "A densidade restante é fundamental para avaliar as opções de tratamento.",
    options: [
      { label: "Normal, apenas entradas leves", value: "normal" },
      { label: "Levemente rarefeito", value: "light" },
      { label: "Moderadamente rarefeito", value: "moderate" },
      { label: "Muito rarefeito", value: "sparse" },
      { label: "Praticamente sem cabelo na área afetada", value: "bald" },
    ],
  },
  {
    id: "family",
    question: "Existe histórico de calvície na sua família?",
    subtitle: "A alopecia androgenética tem forte componente hereditário.",
    options: [
      { label: "Sim, pai e/ou avô paterno", value: "father" },
      { label: "Sim, avô materno", value: "maternal" },
      { label: "Sim, ambos os lados", value: "both" },
      { label: "Não há histórico familiar", value: "none" },
      { label: "Não sei informar", value: "unknown" },
    ],
  },
  {
    id: "tried",
    question: "Você já tentou algum tratamento para calvície?",
    subtitle: "Conhecer tratamentos anteriores ajuda a personalizar a recomendação.",
    options: [
      { label: "Nunca tentei nenhum tratamento", value: "none" },
      { label: "Já usei minoxidil", value: "minoxidil" },
      { label: "Já usei finasterida", value: "finasteride" },
      { label: "Já usei ambos", value: "both" },
      { label: "Já fiz transplante capilar", value: "transplant" },
    ],
  },
  {
    id: "goal",
    question: "Qual é o seu principal objetivo?",
    subtitle: "Entender suas expectativas nos ajuda a indicar o melhor caminho.",
    options: [
      { label: "Parar a queda de cabelo", value: "stop_loss" },
      { label: "Recuperar parte dos cabelos perdidos", value: "partial_recovery" },
      { label: "Recuperação completa e definitiva", value: "full_recovery" },
      { label: "Entender melhor minha situação", value: "understand" },
      { label: "Avaliar opção de transplante", value: "transplant" },
    ],
  },
];

type Answers = Record<string, string>;

interface AssessmentResult {
  norwoodGrade: number;
  recommendation: "medication" | "transplant" | "consultation";
  analysis: string;
  nextSteps: string;
}

export default function Assessment() {

  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const [step, setStep] = useState(0); // 0 = intro, 1..n = questions, n+1 = result
  const [answers, setAnswers] = useState<Answers>({});
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [savedId, setSavedId] = useState<number | null>(null);

  const saveAssessment = trpc.assessment.save.useMutation({
    onSuccess: (data) => {
      setSavedId(data.id);
    }
  });

  const analyzeAssessment = trpc.assessment.analyze.useMutation({
    onSuccess: (data) => {
      setResult(data);
      setIsAnalyzing(false);
      setStep(questions.length + 1);

      // If user is logged in, save automatically
      if (isAuthenticated) {
        saveAssessment.mutate({
          answers,
          norwoodGrade: data.norwoodGrade,
          recommendation: data.recommendation,
          analysis: data.analysis
        });
      }
    },
    onError: () => {
      setIsAnalyzing(false);
    },
  });

  const currentQuestion = questions[step - 1];
  const progress = step === 0 ? 0 : (step / questions.length) * 100;

  const handleAnswer = (value: string) => {
    const newAnswers = { ...answers, [currentQuestion.id]: value };
    setAnswers(newAnswers);

    if (step < questions.length) {
      setTimeout(() => setStep(step + 1), 300);
    } else {
      // Last question - trigger analysis
      setIsAnalyzing(true);
      setStep(questions.length + 1);
      analyzeAssessment.mutate({ answers: newAnswers });
    }
  };

  const getGradeColor = (grade: number) => {
    if (grade <= 2) return "text-green-600";
    if (grade <= 4) return "text-yellow-600";
    return "text-red-600";
  };

  const getGradeBg = (grade: number) => {
    if (grade <= 2) return "bg-green-50 border-green-200";
    if (grade <= 4) return "bg-yellow-50 border-yellow-200";
    return "bg-red-50 border-red-200";
  };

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
            <Search className="w-5 h-5 text-primary" />
            <span className="font-serif font-semibold text-foreground">Avaliação Capilar</span>
          </div>
          <div className="w-24" />
        </div>
        {step > 0 && step <= questions.length && (
          <div className="container pb-2">
            <Progress value={progress} className="h-1.5" />
            <div className="flex justify-between mt-1">
              <span className="text-xs text-muted-foreground">Pergunta {step} de {questions.length}</span>
              <span className="text-xs text-muted-foreground">{Math.round(progress)}% concluído</span>
            </div>
          </div>
        )}
      </div>

      <div className="container py-12 max-w-2xl">
        <AnimatePresence mode="wait">

          {/* Intro */}
          {step === 0 && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center"
            >
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                <Search className="w-10 h-10 text-primary" />
              </div>
              <Badge className="bg-primary/10 text-primary border-primary/20 mb-4">Avaliação inteligente gratuita</Badge>
              <h1 className="font-serif text-4xl font-bold text-foreground mb-4">
                Revele o potencial do seu cabelo
              </h1>
              <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
                Em apenas <strong>7 perguntas rápidas</strong>, nossa tecnologia inteligente avalia seu cabelo e mostra o caminho para realçar sua densidade natural com recomendações personalizadas.
              </p>

              <div className="grid grid-cols-3 gap-4 mb-8">
                {[
                  { icon: ShieldCheck, label: "Totalmente gratuito", color: "text-primary" },
                  { icon: SearchCheck, label: "Análise inteligente", color: "text-primary" },
                  { icon: Clock, label: "Resultado na hora", color: "text-primary" },
                ].map((item, i) => (
                  <div key={i} className="bg-white rounded-xl p-4 border border-border text-center">
                    <item.icon className={`w-6 h-6 ${item.color} mx-auto mb-2`} />
                    <span className="text-xs font-medium text-foreground">{item.label}</span>
                  </div>
                ))}
              </div>

              <Button
                size="lg"
                className="bg-primary text-primary-foreground hover:bg-primary/90 px-10 gap-2 shadow-lg"
                onClick={() => setStep(1)}
              >
                Descubra agora <ArrowRight className="w-5 h-5" />
              </Button>
              <p className="text-xs text-muted-foreground mt-4">
                Suas respostas são 100% confidenciais e protegidas pela LGPD.
              </p>
            </motion.div>
          )}

          {/* Questions */}
          {step >= 1 && step <= questions.length && currentQuestion && (
            <motion.div
              key={`question-${step}`}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="border-border shadow-lg">
                <CardContent className="p-8">
                  <div className="mb-6">
                    <Badge className="bg-primary/10 text-primary border-primary/20 mb-3">
                      {step}/{questions.length}
                    </Badge>
                    <h2 className="font-serif text-2xl font-bold text-foreground mb-2">
                      {currentQuestion.question}
                    </h2>
                    <p className="text-muted-foreground text-sm">{currentQuestion.subtitle}</p>
                  </div>

                  <div className="space-y-3">
                    {currentQuestion.options.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => handleAnswer(option.value)}
                        className={`w-full text-left px-5 py-4 rounded-xl border-2 transition-all duration-200 font-medium text-sm
                          ${answers[currentQuestion.id] === option.value
                            ? "border-primary bg-primary/5 text-primary"
                            : "border-border bg-white text-foreground hover:border-primary/40 hover:bg-muted/30"
                          }`}
                      >
                        <div className="flex items-center justify-between">
                          <span>{option.label}</span>
                          {answers[currentQuestion.id] === option.value && (
                            <CheckCircle className="w-4 h-4 text-primary" />
                          )}
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="flex justify-between mt-8">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setStep(Math.max(0, step - 1))}
                      className="gap-1 text-muted-foreground"
                    >
                      <ChevronLeft className="w-4 h-4" /> Anterior
                    </Button>
                    {answers[currentQuestion.id] && step < questions.length && (
                      <Button
                        size="sm"
                        onClick={() => setStep(step + 1)}
                        className="gap-1 bg-primary text-primary-foreground"
                      >
                        Próxima <ChevronRight className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Loading / Result */}
          {step === questions.length + 1 && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {isAnalyzing ? (
                <div className="text-center py-20">
                  <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                    <Loader2 className="w-10 h-10 text-primary animate-spin" />
                  </div>
                  <h2 className="font-serif text-2xl font-bold text-foreground mb-2">
                    Analisando seu caso...
                  </h2>
                  <p className="text-muted-foreground">
                    Nossa IA está processando suas respostas para gerar uma avaliação personalizada.
                  </p>
                </div>
              ) : result ? (
                <div className="space-y-6">
                  {/* Grade card */}
                  <Card className={`border-2 ${getGradeBg(result.norwoodGrade)}`}>
                    <CardContent className="p-8 text-center">
                      <Badge className="bg-primary/10 text-primary border-primary/20 mb-4">Resultado da Avaliação</Badge>
                      <div className={`text-7xl font-bold font-serif mb-2 ${getGradeColor(result.norwoodGrade)}`}>
                        {result.norwoodGrade}
                      </div>
                      <div className="text-lg font-semibold text-foreground mb-1">
                        Grau {result.norwoodGrade} — Escala Norwood
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {result.norwoodGrade <= 2 && "Calvície leve — início das entradas"}
                        {result.norwoodGrade === 3 && "Calvície moderada — entradas e topo"}
                        {result.norwoodGrade === 4 && "Calvície moderada-avançada"}
                        {result.norwoodGrade === 5 && "Calvície avançada"}
                        {result.norwoodGrade >= 6 && "Calvície severa"}
                      </div>

                      {/* Norwood scale visual */}
                      <div className="flex justify-center gap-1.5 mt-6">
                        {[1, 2, 3, 4, 5, 6, 7].map(g => (
                          <div
                            key={g}
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all
                              ${g === result.norwoodGrade
                                ? "bg-primary text-primary-foreground border-primary scale-125"
                                : g < result.norwoodGrade
                                  ? "bg-primary/20 text-primary border-primary/30"
                                  : "bg-muted text-muted-foreground border-border"
                              }`}
                          >
                            {g}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* AI Analysis */}
                  <Card className="border-border shadow-md">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-2 mb-4">
                        <Search className="w-5 h-5 text-primary" />
                        <h3 className="font-serif font-semibold text-lg text-foreground">Resultados da sua análise</h3>
                      </div>
                      <div className="prose prose-sm max-w-none text-muted-foreground">
                        <Streamdown>{result.analysis}</Streamdown>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Recommendation */}
                  <Card className="border-2 border-primary shadow-lg">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-2 mb-4">
                        <CheckCircle className="w-5 h-5 text-primary" />
                        <h3 className="font-serif font-semibold text-lg text-foreground">Recomendação</h3>
                      </div>
                      <div className="text-sm text-muted-foreground mb-6 leading-relaxed">
                        <Streamdown>{result.nextSteps}</Streamdown>
                      </div>

                      {/* CTA based on recommendation */}
                      <div className="grid sm:grid-cols-2 gap-3">
                        {result.recommendation === "medication" ? (
                          <>
                            <Link href={`/agendar?type=online_consultation${savedId ? `&assessmentId=${savedId}` : ""}`}>
                              <Button className="w-full bg-primary text-primary-foreground gap-2">
                                <Video className="w-4 h-4" />
                                Agendar Teleconsulta
                              </Button>
                            </Link>
                            <Link href={`/agendar?type=presential_consultation${savedId ? `&assessmentId=${savedId}` : ""}`}>
                              <Button variant="outline" className="w-full border-primary text-primary gap-2">
                                <Stethoscope className="w-4 h-4" />
                                Consulta na Clínica
                              </Button>
                            </Link>
                          </>
                        ) : (
                          <>
                            <Link href={`/agendar?type=online_consultation${savedId ? `&assessmentId=${savedId}` : ""}`}>
                              <Button className="w-full bg-primary text-primary-foreground gap-2">
                                <Video className="w-4 h-4" />
                                Consulta Online
                              </Button>
                            </Link>
                            <Link href={`/agendar?type=presential_consultation${savedId ? `&assessmentId=${savedId}` : ""}`}>
                              <Button variant="outline" className="w-full border-primary text-primary gap-2">
                                <Calendar className="w-4 h-4" />
                                Consulta Presencial
                              </Button>
                            </Link>
                          </>
                        )}
                      </div>

                      {!isAuthenticated && (
                        <p className="text-xs text-center text-muted-foreground mt-4 italic">
                          Dica: Faça <Link href="/login" className="text-primary underline">login</Link> para salvar esta avaliação em seu prontuário.
                        </p>
                      )}
                    </CardContent>
                  </Card>

                  <div className="text-center">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => { setStep(0); setAnswers({}); setResult(null); }}
                      className="text-muted-foreground"
                    >
                      Refazer avaliação
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-20">
                  <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
                  <h2 className="font-serif text-xl font-bold text-foreground mb-2">Erro na análise</h2>
                  <p className="text-muted-foreground mb-4">Não foi possível processar sua avaliação. Tente novamente.</p>
                  <Button onClick={() => { setStep(0); setAnswers({}); }}>Tentar novamente</Button>
                </div>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
