import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Assessment from "./pages/Assessment";
import PatientDashboard from "./pages/PatientDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import Scheduling from "./pages/Scheduling";
import SchedulingSuccess from "./pages/SchedulingSuccess";
import SchedulingCancel from "./pages/SchedulingCancel";
import Login from "./pages/Login";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/avaliacao" component={Assessment} />
      <Route path="/paciente" component={PatientDashboard} />
      <Route path="/medico" component={DoctorDashboard} />
      <Route path="/consultas" component={PatientDashboard} />
      <Route path="/agendar" component={Scheduling} />
      <Route path="/scheduling/success" component={SchedulingSuccess} />
      <Route path="/scheduling/cancel" component={SchedulingCancel} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
