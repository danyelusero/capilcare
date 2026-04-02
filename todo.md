# CapilCare - TODO

## Banco de Dados & Infraestrutura
- [x] Schema: tabelas users, hair_assessments, appointments, consultations, prescriptions, exam_requests, exam_results, notifications
- [x] Migrations via pnpm db:push
- [x] Query helpers em server/db.ts
- [x] Routers tRPC completos (assessment, appointments, prescriptions, exams, notifications, patients, consultations, profile)

## Landing Page
- [x] Hero section com CTA para avaliação IA
- [x] Seção de serviços (tratamento medicamentoso + transplante)
- [x] Seção sobre a plataforma e o médico
- [x] Depoimentos de pacientes
- [x] FAQ sobre calvície e tratamentos
- [x] Footer com contato e links
- [x] Navbar responsiva com menu mobile

## Avaliação Capilar com IA
- [x] Questionário interativo (7 perguntas - escala Norwood)
- [x] Análise por IA via LLM com JSON estruturado
- [x] Resultado com grau de calvície e recomendação
- [x] Visualização da escala Norwood (graus 1-7)
- [x] CTA para agendamento baseado no resultado

## Autenticação & Área do Paciente
- [x] Login via OAuth (Manus Auth)
- [x] Perfil do paciente (edição de telefone, data de nascimento, gênero)
- [x] Histórico de consultas com status
- [x] Visualização de receitas digitais com medicamentos
- [x] Upload de resultados de exames (PDF/imagem)
- [x] Visualização de pedidos médicos
- [x] Sistema de notificações (marcar como lida)
- [x] Sidebar de navegação elegante

## Painel Administrativo do Médico
- [x] Lista de pacientes cadastrados
- [x] Gerenciamento de consultas (confirmar, cancelar, concluir, link de videochamada)
- [x] Solicitação de exames com dialog
- [x] Emissão de receitas digitais com dialog
- [x] Notificações do médico
- [x] Estatísticas do painel (pacientes, consultas hoje, pendentes, exames)

## Sistema de Agendamento
- [x] Seleção de tipo de consulta (teleconsulta medicamentosa, teleconsulta transplante, presencial)
- [x] Calendário de disponibilidade (14 dias úteis)
- [x] Seleção de horário (slots de 30min)
- [x] Observações opcionais
- [x] Confirmação com resumo detalhado
- [x] Tela de sucesso com navegação

## Sistema de Notificações
- [x] Notificação para paciente: consulta agendada
- [x] Notificação para paciente: exame solicitado
- [x] Notificação para paciente: receita emitida
- [x] Notificação para médico: novo agendamento
- [x] Notificação para médico: exame enviado pelo paciente
- [x] notifyOwner para alertas ao proprietário da plataforma

## Visual & UX
- [x] Identidade visual elegante (paleta verde escuro + dourado + branco)
- [x] Tipografia profissional (Playfair Display + Inter)
- [x] Animações suaves com framer-motion
- [x] Design responsivo
- [x] Sidebar escura para painéis internos
- [x] Badges e indicadores de status coloridos

## Testes
- [x] Testes unitários para routers principais (16 testes passando)
- [x] Checkpoint final
