import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Screen from "./pages/Screen";
import Bonds from "./pages/Bonds";
import Portfolios from "./pages/Portfolios";
import Disclaimer from "./pages/Disclaimer";

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/screen" element={<Screen />} />
            <Route path="/bonds" element={<Bonds />} />
            <Route path="/disclaimer" element={<Disclaimer />} />
            <Route path="/portfolios" element={<Portfolios />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
