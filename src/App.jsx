import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import About from './pages/About';
import Category from './pages/Category';
import Services from './pages/Services';
import Contact from './pages/Contact';
import PortfolioWeb from './pages/PortfolioWeb';
import PortfolioDesign from './pages/PortfolioDesign';
import PortfolioArt from './pages/PortfolioArt';
import DetailWeb from './pages/DetailWeb';
import DetailDesign from './pages/DetailDesign';
import DetailArt from './pages/DetailArt';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="category" element={<Category />} />
        <Route path="services" element={<Services />} />
        <Route path="contact" element={<Contact />} />
        <Route path="portofolio/portfolio-web" element={<PortfolioWeb />} />
        <Route path="portofolio/portfolio-design" element={<PortfolioDesign />} />
        <Route path="portofolio/portfolio-art" element={<PortfolioArt />} />
        <Route path="portofolio/detail-web1" element={<DetailWeb />} />
        <Route path="portofolio/detail-design" element={<DetailDesign />} />
        <Route path="portofolio/detail-art" element={<DetailArt />} />
        <Route path="*" element={<Home />} />
      </Route>
    </Routes>
  );
}
