import { Link } from "wouter";
import { XCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function SchedulingCancel() {
    return (
        <div className="min-h-screen bg-muted/20 flex flex-col items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-md w-full bg-white rounded-[2.5rem] p-12 text-center shadow-2xl border border-border"
            >
                <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-8">
                    <XCircle className="w-10 h-10 text-red-500" />
                </div>

                <h2 className="font-serif text-3xl font-bold text-foreground mb-4">Pagamento cancelado</h2>
                <p className="text-muted-foreground text-md mb-8 leading-relaxed font-serif italic">
                    O processo de pagamento foi interrompido e o agendamento não foi concluído.
                </p>

                <div className="space-y-3">
                    <Link href="/agendar">
                        <Button className="w-full bg-primary text-primary-foreground py-6 rounded-2xl font-bold flex items-center justify-center gap-2">
                            TENTAR NOVAMENTE
                        </Button>
                    </Link>
                    <Link href="/">
                        <Button variant="ghost" className="w-full py-6 text-muted-foreground flex items-center justify-center gap-2">
                            <ArrowLeft className="w-4 h-4" /> Voltar ao início
                        </Button>
                    </Link>
                </div>
            </motion.div>
        </div>
    );
}
