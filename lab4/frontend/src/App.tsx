import './App.css'
import HomePage from './components/HomePage'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'
import LoginPage from './components/LoginPage'
import RegisterPage from './components/RegisterPage'
import NotAuthorizedPage from './components/NotAuthorizedPage'
import PrivatePage from './components/PrivatePage'
import PageNotFound from './components/PageNotFound'
import PrivateRoute from './components/PrivateRoute'

function App() {
  return (
  <>
  <Router>
    <Routes>
      <Route element={<PrivateRoute />}>
        <Route path="/private" element={<PrivatePage/>}/>
      </Route>
      <Route path="/" element={<HomePage/>} />
      <Route path="/login" element={<LoginPage/>} />
      <Route path="/register" element={<RegisterPage/>} />
      <Route path="/not-authorized" element={<NotAuthorizedPage/>} />
      <Route path="/private" element={<PrivatePage/>} />
      <Route path="*" element={<PageNotFound/>} />
    </Routes>
  </Router>
    </>
  )
}

export default App
