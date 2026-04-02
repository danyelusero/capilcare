import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { CheckCircle, Calendar, ArrowRight, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

export default function SchedulingSuccess() {
    const [location] = useLocation();
    const searchParams = new URLSearchParams(window.location.search);
    const sessionId = searchParams.get("session_id");

    return (
        <div className="min-h-screen bg-muted/20 flex flex-col items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-xl w-full bg-white rounded-[2.5rem] p-12 text-center shadow-2xl border border-border"
            >
                <div className="relative inline-block mb-10">
                    <div className="w-24 h-24 rounded-full bg-emerald-50 flex items-center justify-center mx-auto ring-1 ring-emerald-100">
                        <CheckCircle className="w-12 h-12 text-emerald-600" />
                    </div>
                </div>

                <Badge className="bg-emerald-50 text-emerald-700 border-none px-6 py-2 rounded-full font-bold tracking-widest text-[10px] mb-8">PAGAMENTO CONFIRMADO</Badge>

                <h2 className="font-serif text-4xl font-bold text-foreground mb-6">Tudo pronto!</h2>
                <p className="text-muted-foreground text-lg mb-12 leading-relaxed font-medium font-serif italic">
                    Seu pagamento foi processado com sucesso e sua consulta já está confirmada em nossa agenda.
                </p>

                <div className="space-y-4">
                    <Link href="/paciente">
                        <Button className="w-full bg-primary text-primary-foreground py-8 rounded-2xl font-bold shadow-xl shadow-primary/10 hover:shadow-primary/30 transition-all flex items-center justify-center gap-3">
                            <User className="w-5 h-5" /> ACESSAR MINHA ÁREA
                        </Button>
                    </Link>
                    <Link href="/">
                        <Button variant="outline" className="w-full py-8 rounded-2xl font-bold border-border text-foreground hover:bg-muted transition-all">
                            VOLTAR AO INÍCIO
                        </Button>
                    </Link>
                </div>

                <p className="mt-12 text-[10px] text-muted-foreground font-bold tracking-widest uppercase opacity-60">
                    Um comprovante foi enviado para o seu e-mail
                </p>
            </motion.div>
        </div>
    );
}
