import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Navigation } from "./components/Navigation";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Workspace from "./pages/Workspace";
import Tasks from "./pages/Tasks";
import Achievements from "./pages/Achievements";
import Themes from "./pages/Themes";
import Assistant from "./pages/Assistant";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/desk" element={<><Navigation /><Workspace /></>} />
          <Route path="/workspace" element={<><Navigation /><Workspace /></>} />
          <Route path="/tasks" element={<><Navigation /><Tasks /></>} />
          <Route path="/achievements" element={<><Navigation /><Achievements /></>} />
          <Route path="/themes" element={<><Navigation /><Themes /></>} />
          <Route path="/assistant" element={<><Navigation /><Assistant /></>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
