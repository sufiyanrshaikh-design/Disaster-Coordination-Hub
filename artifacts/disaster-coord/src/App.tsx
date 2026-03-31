import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Ngos from "@/pages/ngos";
import NgoRegister from "@/pages/ngo-register";
import NgoDetail from "@/pages/ngo-detail";
import Zones from "@/pages/zones";
import ZoneClaim from "@/pages/zone-claim";
import ZoneDetail from "@/pages/zone-detail";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/ngos" component={Ngos} />
        <Route path="/ngos/register" component={NgoRegister} />
        <Route path="/ngos/:id" component={NgoDetail} />
        <Route path="/zones" component={Zones} />
        <Route path="/zones/claim" component={ZoneClaim} />
        <Route path="/zones/:id" component={ZoneDetail} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
