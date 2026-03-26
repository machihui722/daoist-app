/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import Home from './pages/Home';
import Draw from './pages/Draw';
import Blessing from './pages/Blessing';
import Result from './pages/Result';
import Meditation from './pages/Meditation';
import Wish from './pages/Wish';
import Profile from './pages/Profile';
import Almanac from './pages/Almanac';
import Notifications from './pages/Notifications';
import Dream from './pages/Dream';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="draw" element={<Draw />} />
          <Route path="blessing" element={<Blessing />} />
          <Route path="result/:id" element={<Result />} />
          <Route path="meditation" element={<Meditation />} />
          <Route path="wish" element={<Wish />} />
          <Route path="profile" element={<Profile />} />
          <Route path="almanac" element={<Almanac />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="dream" element={<Dream />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
