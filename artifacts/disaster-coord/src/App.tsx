import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout";
import Dashboard from "@/pages/dashboard";
import NotFound from "@/pages/not-found";
import MapPage from "@/pages/map";
import AreasPage from "@/pages/areas";
import AreaNewPage from "@/pages/area-new";
import AreaDetailPage from "@/pages/area-detail";
import NgosPage from "@/pages/ngos";
import NgoRegisterPage from "@/pages/ngo-register";
import PriorityPage from "@/pages/priority";

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false, retry: false } },
});

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/map" component={MapPage} />
        <Route path="/areas" component={AreasPage} />
        <Route path="/areas/new" component={AreaNewPage} />
        <Route path="/areas/:id" component={AreaDetailPage} />
        <Route path="/ngos" component={NgosPage} />
        <Route path="/ngos/register" component={NgoRegisterPage} />
        <Route path="/priority" component={PriorityPage} />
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