import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import Recommendations from './pages/Recommendations';
import RecipeDetail from './pages/RecipeDetail';
import Favorites from './pages/Favorites';
import CookingAssistant from './pages/CookingAssistant';
import MealPlanner from './pages/MealPlanner';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout><Home /></Layout>} />
        <Route path="/recommend" element={<Layout><Recommendations /></Layout>} />
        <Route path="/recipe/:id" element={<Layout><RecipeDetail /></Layout>} />
        <Route path="/favorites" element={<Layout><Favorites /></Layout>} />
        <Route path="/meal-planner" element={<Layout><MealPlanner /></Layout>} />
        <Route path="/assistant" element={<Layout hideWidget><CookingAssistant /></Layout>} />
      </Routes>
    </BrowserRouter>
  );
}
