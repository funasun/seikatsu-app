import { Route, Routes } from 'react-router-dom'
import { LevelProvider } from './lib/level'
import Layout from './components/Layout'
import Home from './pages/Home'
import DiagnosisPage from './pages/DiagnosisPage'
import TopicsPage from './pages/TopicsPage'
import TopicPage from './pages/TopicPage'
import EventsPage from './pages/EventsPage'
import EventPage from './pages/EventPage'
import FlowPage from './pages/FlowPage'
import SimulatorPage from './pages/SimulatorPage'
import TaxSimPage from './pages/TaxSimPage'
import SearchPage from './pages/SearchPage'
import FeedbackPage from './pages/FeedbackPage'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <LevelProvider>
      <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/start" element={<DiagnosisPage />} />
        <Route path="/topics" element={<TopicsPage />} />
        <Route path="/topic/:id" element={<TopicPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/event/:id" element={<EventPage />} />
        <Route path="/flow/:id" element={<FlowPage />} />
        <Route path="/sim/income" element={<SimulatorPage />} />
        <Route path="/sim/tax" element={<TaxSimPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/feedback" element={<FeedbackPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      </Routes>
    </LevelProvider>
  )
}
