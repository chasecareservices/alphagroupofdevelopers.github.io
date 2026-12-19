import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { useEffect } from "react";
import { Route, Switch, useLocation } from "wouter";
import { getPageMeta } from "@shared/pageMeta";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { SiteDataProvider } from "./contexts/SiteDataContext";
import { AdminAuthProvider } from "./contexts/AdminAuthContext";
import SmoothScroll from "./components/layout/SmoothScroll";
import CustomCursor from "./components/ui/CustomCursor";
import Home from "./pages/Home";
import Team from "./pages/Team";
import Services from "./pages/Services";
import Projects from "./pages/Projects";
import Contact from "./pages/Contact";
import Insights from "./pages/Insights";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import Licensing from "./pages/Licensing";
import Events from "./pages/Events";
import Admin from "./pages/Admin";

/** Keeps the tab title and description in step with the current page. */
function PageMeta() {
  const [location] = useLocation();
  useEffect(() => {
    const meta = getPageMeta(location);
    document.title = meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", meta.description);
  }, [location]);
  return null;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/team" component={Team} />
      <Route path="/services" component={Services} />
      <Route path="/projects" component={Projects} />
      <Route path="/insights" component={Insights} />
      <Route path="/events" component={Events} />
      <Route path="/contact" component={Contact} />
      <Route path="/terms" component={Terms} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/licensing" component={Licensing} />
      <Route path="/admin" component={Admin} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light" switchable={true}>
        <SiteDataProvider>
          <AdminAuthProvider>
            <SmoothScroll>
              <TooltipProvider>
                <CustomCursor />
                <Toaster richColors position="top-right" />
                <PageMeta />
                <Router />
              </TooltipProvider>
            </SmoothScroll>
          </AdminAuthProvider>
        </SiteDataProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
