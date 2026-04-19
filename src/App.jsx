import { Routes, Route } from 'react-router-dom'
import Home from './components/Home'
import DigitalCloset from './apps/DigitalCloset'
import MatchaLog from './apps/MatchaLog'
import ExpenseSplitter from './apps/ExpenseSplitter'
import GratitudeJournal from './apps/GratitudeJournal'
import PackingList from './apps/PackingList'
import FoodChooser from './apps/FoodChooser'
import HabitTracker from './apps/HabitTracker'
import ColorAnalysis from './apps/ColorAnalysis'
import BirthdayWishlist from './apps/BirthdayWishlist'
import CapybaraTodo from './apps/CapybaraTodo'
import InvoiceGenerator from './apps/InvoiceGenerator'
import BirthdayReminder from './apps/BirthdayReminder'
import StudyPlane from './apps/StudyPlane'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/closet" element={<DigitalCloset />} />
      <Route path="/matcha" element={<MatchaLog />} />
      <Route path="/expenses" element={<ExpenseSplitter />} />
      <Route path="/gratitude" element={<GratitudeJournal />} />
      <Route path="/packing" element={<PackingList />} />
      <Route path="/food" element={<FoodChooser />} />
      <Route path="/habits" element={<HabitTracker />} />
      <Route path="/colors" element={<ColorAnalysis />} />
      <Route path="/wishlist" element={<BirthdayWishlist />} />
      <Route path="/capybara" element={<CapybaraTodo />} />
      <Route path="/invoice" element={<InvoiceGenerator />} />
      <Route path="/birthdays" element={<BirthdayReminder />} />
      <Route path="/study" element={<StudyPlane />} />
    </Routes>
  )
}
