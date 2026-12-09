import { Routes, Route } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Layout from '@/components/Layout';
import HomePage from '@/pages/HomePage/HomePage';
import QuizPage from '@/pages/QuizPage/QuizPage';
import ResultPage from '@/pages/ResultPage/ResultPage';
import PayPage from '@/pages/PayPage/PayPage';
import CardPage from '@/pages/CardPage/CardPage';
import SharePage from '@/pages/SharePage/SharePage';
import MinePage from '@/pages/MinePage/MinePage';
import NotFoundPage from '@/pages/NotFoundPage/NotFoundPage';
import LegalPage from '@/pages/LegalPage';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="quiz" element={<QuizPage />} />
          <Route path="result" element={<ResultPage />} />
          <Route path="pay" element={<PayPage />} />
          <Route path="c/:token" element={<CardPage />} />
          <Route path="s/:code" element={<SharePage />} />
          <Route path="mine" element={<MinePage />} />
          <Route path="privacy" element={<LegalPage type="privacy" />} />
          <Route path="terms" element={<LegalPage type="terms" />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </MotionConfig>
  );
}
