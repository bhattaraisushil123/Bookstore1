
import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';

import AddUser from './components/AddUser';

const ChartDemo = lazy(() => import('./pages/ChartDemo.jsx'));

function App() {
    return (
        <div>
            <Suspense fallback={<p>Loading...</p>}>
                <Routes>
                    <Route path="/" element={<AddUser />} />
                    <Route path="/chart" element={<ChartDemo />} />
                </Routes>
            </Suspense>
        </div>
    );
}

export default App;
