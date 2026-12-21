import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { SmoothScroll } from './animations/SmoothScroll';
import { ContentProvider } from './context/ContentContext';
import { IntroProvider } from './context/IntroContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/layout/Layout';
import PageLoader from './components/layout/PageLoader';

const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const OurCoffee = lazy(() => import('./pages/OurCoffee'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const ExperienceCenter = lazy(() => import('./pages/ExperienceCenter'));
const Gallery = lazy(() => import('./pages/Gallery'));
const Contact = lazy(() => import('./pages/Contact'));
const NotFound = lazy(() => import('./pages/NotFound'));
// The admin area is a separate chunk that the public site never loads.
const AdminApp = lazy(() => import('./pages/admin/AdminApp'));

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/admin/*" element={<AdminApp />} />
          <Route
            element={
              <IntroProvider>
                <ContentProvider>
                  <SmoothScroll>
                    <Layout />
                  </SmoothScroll>
                </ContentProvider>
              </IntroProvider>
            }
          >
            <Route index element={<Suspense fallback={<PageLoader />}><Home /></Suspense>} />
            <Route path="about" element={<Suspense fallback={<PageLoader />}><About /></Suspense>} />
            <Route path="coffee" element={<Suspense fallback={<PageLoader />}><OurCoffee /></Suspense>} />
            <Route path="coffee/:slug" element={<Suspense fallback={<PageLoader />}><ProductDetail /></Suspense>} />
            <Route path="experience-center" element={<Suspense fallback={<PageLoader />}><ExperienceCenter /></Suspense>} />
            <Route path="gallery" element={<Suspense fallback={<PageLoader />}><Gallery /></Suspense>} />
            <Route path="contact" element={<Suspense fallback={<PageLoader />}><Contact /></Suspense>} />
            <Route path="*" element={<Suspense fallback={<PageLoader />}><NotFound /></Suspense>} />
          </Route>
        </Routes>
      </Suspense>
      </ThemeProvider>
    </BrowserRouter>
  );
}
