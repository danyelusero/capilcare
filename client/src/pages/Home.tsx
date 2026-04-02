import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import {
  Video,
  FileText,
  Calendar,
  Star,
  ChevronRight,
  Shield,
  Award,
  Clock,
  ArrowRight,
  CheckCircle,
  Stethoscope,
  Phone,
  Mail,
  MapPin,
  Menu,
  X,
  Search,
  ClipboardList,
  UserCheck,
  Microscope,
} from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.12 } },
};

function Navbar() {
  const { user, isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-border shadow-sm">
      <div className="container flex items-center justify-between h-16">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">CC</span>
          </div>
          <span className="font-serif font-semibold text-xl text-primary">CapilCare</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          <a href="#servicos" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Serviços</a>
          <a href="#tratamentos" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Tratamentos</a>
          <a href="#medico" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">O Especialista</a>
          <a href="#depoimentos" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Depoimentos</a>
          <a href="#contato" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Contato</a>
        </div>

        {/* CTA */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <Link href="/paciente">
              <Button variant="outline" size="sm" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                Minha Área
              </Button>
            </Link>
          ) : (
            <a href={getLoginUrl()}>
              <Button variant="outline" size="sm" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                Entrar
              </Button>
            </a>
          )}
          <Link href="/avaliacao">
            <Button size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold">
              Avaliação Gratuita
            </Button>
          </Link>
        </div>

        {/* Mobile menu button */}
        <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-border px-4 py-4 flex flex-col gap-4">
          <a href="#servicos" className="text-sm font-medium text-muted-foreground" onClick={() => setMobileOpen(false)}>Serviços</a>
          <a href="#tratamentos" className="text-sm font-medium text-muted-foreground" onClick={() => setMobileOpen(false)}>Tratamentos</a>
          <a href="#medico" className="text-sm font-medium text-muted-foreground" onClick={() => setMobileOpen(false)}>O Especialista</a>
          <a href="#depoimentos" className="text-sm font-medium text-muted-foreground" onClick={() => setMobileOpen(false)}>Depoimentos</a>
          <Link href="/avaliacao">
            <Button className="w-full bg-accent text-accent-foreground">Avaliação Gratuita</Button>
          </Link>
        </div>
      )}
    </nav>
  );
}

function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center pt-16 overflow-hidden bg-hero-pattern">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 right-0 w-96 h-96 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute bottom-20 left-0 w-80 h-80 rounded-full bg-accent/10 blur-3xl" />
      </div>

      <div className="container relative z-10">
        <div className="flex justify-center">
          {/* Hero content — full width centered */}
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="visible"
            className="flex flex-col gap-6 max-w-2xl text-center items-center"
          >

            <motion.h1 variants={fadeUp} className="font-serif text-5xl lg:text-6xl font-bold text-foreground leading-tight">
              Recupere sua{" "}
              <span className="text-gradient-gold">confiança</span>{" "}
              com cuidado especializado
            </motion.h1>

            <motion.p variants={fadeUp} className="text-lg text-muted-foreground leading-relaxed max-w-lg">
              Avaliação capilar com inteligência artificial, consultas online com especialistas e agendamento de transplante capilar — tudo em uma plataforma segura e elegante.
            </motion.p>

            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4">
              <Link href="/avaliacao">
                <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold px-8 gap-2 shadow-lg">
                  <Search className="w-5 h-5" />
                  Avaliação capilar inteligente
                </Button>
              </Link>
              <Link href="/agendar">
                <Button size="lg" variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground gap-2">
                  <Calendar className="w-5 h-5" />
                  Agendar Consulta
                </Button>
              </Link>
            </motion.div>

            <motion.div variants={fadeUp} className="flex items-center gap-6 pt-2">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-primary" />
                <span className="text-sm text-muted-foreground">100% Seguro</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-accent" />
                <span className="text-sm text-muted-foreground">Médico Certificado</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                <span className="text-sm text-muted-foreground">Atendimento Rápido</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function ServicesSection() {
  const services = [
    {
      icon: Search,
      title: "Descubra seu potencial capilar",
      description: "Descubra em alguns cliques o potencial do seu cabelo. É rápido e fácil!",
      color: "text-primary",
      bg: "bg-primary/10",
      cta: "Avaliação capilar inteligente",
      href: "/avaliacao",
    },
    {
      icon: Video,
      title: "Consulta Online",
      description: "Teleconsulta com especialista para tratamentos medicamentosos como finasterida e minoxidil.",
      color: "text-primary",
      bg: "bg-primary/10",
      cta: "Agendar consulta",
      href: "/agendar",
    },
    {
      icon: ClipboardList,
      title: "Gestão de Exames",
      description: "Receba pedidos de exames digitais, faça upload dos resultados e acesse receitas médicas online.",
      color: "text-primary",
      bg: "bg-primary/10",
      cta: "Área do paciente",
      href: "/paciente",
    },
    {
      icon: Stethoscope,
      title: "Transplante Capilar",
      description: "Agende sua consulta para transplante capilar FUE com o cirurgião plástico especializado.",
      color: "text-primary",
      bg: "bg-primary/10",
      cta: "Agendar consulta",
      href: "/agendar",
    },
  ];

  return (
    <section id="servicos" className="py-24 bg-white">
      <div className="container">
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <motion.div variants={fadeUp}>
            <Badge className="bg-primary/10 text-primary border-primary/20 mb-4">Nossos Serviços</Badge>
          </motion.div>
          <motion.h2 variants={fadeUp} className="font-serif text-4xl font-bold text-foreground mb-4">
            Uma jornada completa para a saúde capilar
          </motion.h2>
          <motion.p variants={fadeUp} className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Da avaliação inicial ao acompanhamento pós-transplante, oferecemos cuidado integral em cada etapa do seu tratamento.
          </motion.p>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {services.map((service, idx) => (
            <motion.div key={idx} variants={fadeUp}>
              <Card className="card-hover h-full border-border group">
                <CardContent className="p-6 flex flex-col h-full">
                  <div className={`w-12 h-12 rounded-xl ${service.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <service.icon className={`w-6 h-6 ${service.color}`} />
                  </div>
                  <h3 className="font-serif font-semibold text-lg text-foreground mb-2">{service.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed flex-1">{service.description}</p>
                  <Link href={service.href} className="mt-4">
                    <Button variant="ghost" size="sm" className="text-primary hover:text-primary p-0 gap-1 font-medium">
                      {service.cta} <ChevronRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function TreatmentsSection() {
  const treatments = [
    {
      icon: Microscope,
      title: "Tratamento Medicamentoso",
      subtitle: "Para calvície inicial (Graus I–III)",
      items: ["Finasterida oral", "Minoxidil tópico", "Suplementação capilar", "Acompanhamento periódico"],
      color: "border-primary",
      badge: "Consulta Online",
      badgeColor: "bg-primary/10 text-primary",
    },
    {
      icon: UserCheck,
      title: "Transplante Capilar FUE",
      subtitle: "Para calvície avançada (Graus IV–VII)",
      items: ["Técnica FUE sem cicatriz", "Resultado natural e permanente", "Pós-operatório acompanhado", "Consulta presencial ou online"],
      color: "border-primary/40",
      badge: "Cirurgia Especializada",
      badgeColor: "bg-primary/10 text-primary",
    },
  ];

  return (
    <section id="tratamentos" className="py-24 bg-muted/30">
      <div className="container">
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <motion.div variants={fadeUp}>
            <Badge className="bg-accent/15 text-accent-foreground border-accent/30 mb-4">Tratamentos</Badge>
          </motion.div>
          <motion.h2 variants={fadeUp} className="font-serif text-4xl font-bold text-foreground mb-4">
            O tratamento certo para cada caso
          </motion.h2>
          <motion.p variants={fadeUp} className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Nossa avaliação com IA identifica o grau de calvície e indica o caminho mais eficaz para a sua recuperação capilar.
          </motion.p>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto"
        >
          {treatments.map((t, idx) => (
            <motion.div key={idx} variants={fadeUp}>
              <Card className={`h-full border-2 ${t.color} shadow-lg`}>
                <CardContent className="p-8">
                  <Badge className={`${t.badgeColor} border-0 mb-4`}>{t.badge}</Badge>
                  <div className="flex items-center gap-3 mb-2">
                    <t.icon className="w-6 h-6 text-primary" />
                    <h3 className="font-serif text-xl font-bold text-foreground">{t.title}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-6">{t.subtitle}</p>
                  <ul className="space-y-3">
                    {t.items.map((item, i) => (
                      <li key={i} className="flex items-center gap-3 text-sm text-foreground">
                        <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Link href="/avaliacao" className="mt-6 block">
                    <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
                      Fazer Avaliação Gratuita <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function DoctorSection() {
  return (
    <section id="medico" className="py-24 bg-white">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <div className="relative">
              <div className="w-full aspect-[4/5] rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-32 h-32 rounded-full bg-primary/20 mx-auto mb-4 flex items-center justify-center">
                    <Stethoscope className="w-16 h-16 text-primary" />
                  </div>
                  <p className="text-muted-foreground text-sm">Foto do especialista</p>
                </div>
              </div>
              {/* Credentials card */}
              <div className="absolute -bottom-6 -right-6 bg-white border border-border rounded-xl p-4 shadow-xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                    <Award className="w-5 h-5 text-accent-foreground" />
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Cirurgião Plástico</div>
                    <div className="text-sm font-semibold text-foreground">CRM: 00000-SP</div>
                    <div className="text-xs text-muted-foreground">RQE: 00000</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="flex flex-col gap-6"
          >
            <motion.div variants={fadeUp}>
              <Badge className="bg-primary/10 text-primary border-primary/20 mb-2">O Especialista</Badge>
            </motion.div>
            <motion.h2 variants={fadeUp} className="font-serif text-4xl font-bold text-foreground">
              Cuidado especializado com quem entende de cabelo
            </motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground leading-relaxed">
              Cirurgião plástico com mais de 15 anos de experiência exclusiva em transplante capilar, utilizando as técnicas mais avançadas disponíveis no mercado.
            </motion.p>

            <motion.div variants={fadeUp} className="grid grid-cols-2 gap-4">
              {[
                { label: "Especialidade", value: "Cirurgia Plástica" },
                { label: "Técnica", value: "FUE Avançado" },
                { label: "Formação", value: "USP / Harvard" },
                { label: "Membro", value: "SBCP / ISHRS" },
              ].map((item, i) => (
                <div key={i} className="bg-muted/50 rounded-xl p-4">
                  <div className="text-xs text-muted-foreground mb-1">{item.label}</div>
                  <div className="font-semibold text-foreground">{item.value}</div>
                </div>
              ))}
            </motion.div>

            <motion.div variants={fadeUp}>
              <Link href="/agendar">
                <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
                  <Calendar className="w-5 h-5" />
                  Agendar com o Especialista
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function TestimonialsSection() {
  const testimonials = [
    {
      name: "Carlos M.",
      age: 38,
      text: "A avaliação com IA foi surpreendentemente precisa. Em poucos minutos, entendi exatamente meu grau de calvície e qual tratamento era ideal para mim. O processo todo foi muito profissional.",
      rating: 5,
      treatment: "Transplante FUE",
    },
    {
      name: "Roberto A.",
      age: 45,
      text: "Comecei com a consulta online para finasterida e minoxidil. O médico foi extremamente atencioso, a receita digital chegou na hora e o acompanhamento é excelente.",
      rating: 5,
      treatment: "Tratamento Medicamentoso",
    },
    {
      name: "André S.",
      age: 32,
      text: "Fiz o transplante há 8 meses e o resultado superou todas as expectativas. A plataforma facilitou muito o acompanhamento pós-operatório com envio de fotos e exames.",
      rating: 5,
      treatment: "Transplante FUE",
    },
  ];

  return (
    <section id="depoimentos" className="py-24 bg-primary text-primary-foreground">
      <div className="container">
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <motion.div variants={fadeUp}>
            <Badge className="bg-white/10 text-white border-white/20 mb-4">Depoimentos</Badge>
          </motion.div>
          <motion.h2 variants={fadeUp} className="font-serif text-4xl font-bold text-white mb-4">
            O que nossos pacientes dizem
          </motion.h2>
          <motion.p variants={fadeUp} className="text-primary-foreground/70 text-lg">
            Histórias reais de transformação e confiança recuperada.
          </motion.p>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid md:grid-cols-3 gap-6"
        >
          {testimonials.map((t, idx) => (
            <motion.div key={idx} variants={fadeUp}>
              <Card className="bg-white/10 border-white/20 backdrop-blur-sm h-full">
                <CardContent className="p-6">
                  <div className="flex gap-1 mb-4">
                    {Array(t.rating).fill(0).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-accent text-accent" />
                    ))}
                  </div>
                  <p className="text-white/90 text-sm leading-relaxed mb-6 italic">"{t.text}"</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white">{t.name}</div>
                      <div className="text-xs text-white/60">{t.age} anos</div>
                    </div>
                    <Badge className="bg-accent/20 text-white border-accent/30 text-xs">{t.treatment}</Badge>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  const steps = [
    { num: "01", title: "Descubra seu potencial capilar", desc: "Descubra em alguns cliques o potencial do seu cabelo. É rápido e fácil!", icon: Search },
    { num: "02", title: "Plano de cuidados sob medida", desc: "Receba uma análise completa e personalizada, com recomendações de tratamento adaptadas ao seu perfil único.", icon: ClipboardList },
    { num: "03", title: "Converse com um especialista", desc: "Agende sua teleconsulta ou atendimento presencial com cirurgiões experientes e tire todas as suas dúvidas.", icon: Stethoscope },
    { num: "04", title: "Transformação com acompanhamento total", desc: "Comece seu tratamento com suporte contínuo da plataforma, garantindo resultados reais e cuidados durante todo o processo.", icon: UserCheck },
  ];

  return (
    <section className="py-24 bg-muted/20">
      <div className="container">
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <motion.div variants={fadeUp}>
            <Badge className="bg-primary/10 text-primary border-primary/20 mb-4">Como Funciona</Badge>
          </motion.div>
          <motion.h2 variants={fadeUp} className="font-serif text-4xl font-bold text-foreground mb-4">
            Simples, rápido e eficaz
          </motion.h2>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid md:grid-cols-4 gap-8"
        >
          {steps.map((step, idx) => (
            <motion.div key={idx} variants={fadeUp} className="text-center relative">
              {idx < steps.length - 1 && (
                <div className="hidden md:block absolute top-8 left-[60%] w-[80%] h-px bg-gradient-to-r from-primary/30 to-transparent" />
              )}
              <div className="w-16 h-16 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center mx-auto mb-4 relative z-10">
                <step.icon className="w-7 h-7 text-primary" />
              </div>
              <div className="text-xs font-bold text-accent mb-2">{step.num}</div>
              <h3 className="font-serif font-semibold text-lg text-foreground mb-2">{step.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function CTASection() {
  return (
    <section className="py-20 bg-white">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="bg-gradient-to-br from-primary to-primary/80 rounded-3xl p-12 text-center text-white relative overflow-hidden"
        >
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white blur-3xl" />
            <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-accent blur-3xl" />
          </div>
          <div className="relative z-10">
            <Badge className="bg-white/20 text-white border-white/30 mb-6">Comece Agora</Badge>
            <h2 className="font-serif text-4xl font-bold text-white mb-4">
              Pronto para recuperar seus cabelos?
            </h2>
            <p className="text-white/80 text-lg mb-8 max-w-xl mx-auto">
              Faça sua avaliação gratuita com IA agora mesmo e descubra qual é o melhor caminho para você.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/avaliacao">
                <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold px-8 gap-2 shadow-lg">
                  <Search className="w-5 h-5" />
                  Avaliação capilar inteligente
                </Button>
              </Link>
              <Link href="/agendar">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-primary gap-2">
                  <Calendar className="w-5 h-5" />
                  Agendar Consulta
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function FAQSection() {
  const faqs = [
    { q: "O que é a escala Norwood?", a: "A escala Norwood (ou Hamilton-Norwood) é o padrão médico para classificar o grau de calvície masculina, variando de I (sem calvície) a VII (calvície severa). Nossa IA utiliza essa escala para avaliar seu caso." },
    { q: "Quais medicamentos são usados no tratamento?", a: "Os principais são finasterida (inibidor de DHT) e minoxidil (vasodilatador). Ambos são aprovados pela ANVISA e comprovados cientificamente para tratamento de alopecia androgenética." },
    { q: "Como funciona o transplante FUE?", a: "A técnica FUE (Follicular Unit Extraction) extrai folículos individualmente da área doadora (geralmente a nuca) e os implanta na área calva, sem cicatriz linear e com recuperação rápida." },
    { q: "Posso fazer a consulta 100% online?", a: "Sim! Para tratamentos medicamentosos, toda a jornada é online: avaliação, consulta, receita digital e pedido de exames. Para o transplante, a consulta inicial pode ser online, mas o procedimento é presencial." },
    { q: "Quanto tempo leva para ver resultados?", a: "Para medicamentos, os primeiros resultados aparecem entre 3 a 6 meses. Para o transplante, os fios transplantados crescem progressivamente, com resultado final entre 12 e 18 meses." },
  ];

  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="faq" className="py-24 bg-muted/20">
      <div className="container max-w-3xl">
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <motion.div variants={fadeUp}>
            <Badge className="bg-primary/10 text-primary border-primary/20 mb-4">FAQ</Badge>
          </motion.div>
          <motion.h2 variants={fadeUp} className="font-serif text-4xl font-bold text-foreground">
            Perguntas frequentes
          </motion.h2>
        </motion.div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.08 }}
            >
              <Card className="border-border overflow-hidden">
                <button
                  className="w-full text-left p-5 flex items-center justify-between gap-4 hover:bg-muted/30 transition-colors"
                  onClick={() => setOpen(open === idx ? null : idx)}
                >
                  <span className="font-medium text-foreground">{faq.q}</span>
                  <ChevronRight className={`w-4 h-4 text-muted-foreground flex-shrink-0 transition-transform ${open === idx ? "rotate-90" : ""}`} />
                </button>
                {open === idx && (
                  <div className="px-5 pb-5">
                    <div className="h-px bg-border mb-4" />
                    <p className="text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  return (
    <section id="contato" className="py-24 bg-white">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-16">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <Badge className="bg-primary/10 text-primary border-primary/20 mb-4">Contato</Badge>
            <h2 className="font-serif text-4xl font-bold text-foreground mb-4">Entre em contato</h2>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              Tem alguma dúvida? Nossa equipe está pronta para ajudar você a dar o primeiro passo rumo à recuperação capilar.
            </p>
            <div className="space-y-4">
              {[
                { icon: Phone, label: "WhatsApp", value: "(11) 99999-9999" },
                { icon: Mail, label: "E-mail", value: "contato@capilcare.com.br" },
                { icon: MapPin, label: "Localização", value: "São Paulo, SP — Brasil" },
                { icon: Clock, label: "Atendimento", value: "Seg–Sex: 8h às 18h" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">{item.label}</div>
                    <div className="font-medium text-foreground">{item.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <Card className="border-border shadow-lg">
              <CardContent className="p-8">
                <h3 className="font-serif text-xl font-semibold text-foreground mb-6">Envie uma mensagem</h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-foreground mb-1.5 block">Nome</label>
                      <input className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="Seu nome" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-foreground mb-1.5 block">Telefone</label>
                      <input className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="(11) 99999-9999" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1.5 block">E-mail</label>
                    <input type="email" className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="seu@email.com" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1.5 block">Mensagem</label>
                    <textarea rows={4} className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none" placeholder="Como podemos ajudar?" />
                  </div>
                  <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                    Enviar Mensagem
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-foreground text-background py-12">
      <div className="container">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-primary/30 flex items-center justify-center">
                <span className="text-white font-bold text-sm">CC</span>
              </div>
              <span className="font-serif font-semibold text-xl text-white">CapilCare</span>
            </div>
            <p className="text-background/60 text-sm leading-relaxed max-w-xs">
              Plataforma de telemedicina capilar especializada, unindo tecnologia e medicina para cuidar da sua saúde capilar.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">Serviços</h4>
            <ul className="space-y-2 text-sm text-background/60">
              <li><Link href="/avaliacao" className="hover:text-white transition-colors">Avaliação com IA</Link></li>
              <li><Link href="/agendar" className="hover:text-white transition-colors">Consulta Online</Link></li>
              <li><Link href="/agendar" className="hover:text-white transition-colors">Transplante Capilar</Link></li>
              <li><Link href="/paciente" className="hover:text-white transition-colors">Área do Paciente</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-background/60">
              <li><a href="#" className="hover:text-white transition-colors">Política de Privacidade</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Termos de Uso</a></li>
              <li><a href="#" className="hover:text-white transition-colors">LGPD</a></li>
            </ul>
          </div>
        </div>
        <div className="h-px bg-white/10 mb-6" />
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-background/40">
          <p>© 2026 CapilCare. Todos os direitos reservados.</p>
          <p>Plataforma regulamentada pelo CFM e ANVISA</p>
        </div>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <HeroSection />
      <ServicesSection />
      <TreatmentsSection />
      <HowItWorksSection />
      <DoctorSection />
      <TestimonialsSection />
      <FAQSection />
      <CTASection />
      <ContactSection />
      <Footer />
    </div>
  );
}
