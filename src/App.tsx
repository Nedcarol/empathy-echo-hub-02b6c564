import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import About from "./pages/About";
import Resources from "./pages/Resources";
import Circles from "./pages/Circles";
import Challenges from "./pages/Challenges";
import Crisis from "./pages/Crisis";
import Contact from "./pages/Contact";
import Companion from "./pages/Companion";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Meditation from "./pages/Meditation";
import SupportWall from "./pages/SupportWall";
import Goals from "./pages/Goals";
import Donate from "./pages/Donate";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/about" element={<About />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/circles" element={<Circles />} />
            <Route path="/challenges" element={<Challenges />} />
            <Route path="/crisis" element={<Crisis />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/companion" element={<Companion />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/meditation" element={<Meditation />} />
            <Route path="/support-wall" element={<SupportWall />} />
            <Route path="/goals" element={<Goals />} />
            <Route path="/donate" element={<Donate />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
