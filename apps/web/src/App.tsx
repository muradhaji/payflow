import { Outlet, Route, Routes } from 'react-router-dom';

import { localStorageColorSchemeManager, MantineProvider } from '@mantine/core';
import { DatesProvider } from '@mantine/dates';
import { Notifications } from '@mantine/notifications';
import { useTranslation } from 'react-i18next';

import Home from './components/Home';
import Login from './components/auth/Login';
import SignUp from './components/auth/SignUp';
import PrivateRoute from './components/auth/PrivateRoute';
import NotFound from './components/common/NotFound/NotFound';

import Dashboard from './components/dashboard/Dashboard';

import LabelsPage from './components/labels/LabelsPage';
import OverdueRedirect from './components/payments/OverdueRedirect';
import PaymentsPage from './components/payments/PaymentsPage';
import { PAYMENT_TABS } from './components/payments/tabs';

import AddInstallment from './components/installments/AddInstallment/AddInstallment';
import EditInstallment from './components/installments/EditInstallment/EditInstallment';
import InstallmentDetails from './components/installments/InstallmentDetails/InstallmentDetails';

import Layout from './components/common/Layout/Layout';

import './App.css';
import { cssVariablesResolver, theme } from './theme/theme';
import { ModalsProvider } from '@mantine/modals';

const colorSchemeManager = localStorageColorSchemeManager({
  key: 'my-app-color-scheme',
});

function App() {
  const { i18n } = useTranslation();

  return (
    <>
      <MantineProvider
        theme={theme}
        cssVariablesResolver={cssVariablesResolver}
        colorSchemeManager={colorSchemeManager}
        defaultColorScheme='auto'
      >
        <Notifications position='top-center' />
        <DatesProvider settings={{ locale: i18n.language }}>
          <ModalsProvider>
            <Routes>
              <Route path='/' element={<Layout />}>
                <Route index element={<Home />} />
                <Route path='/login' element={<Login />} />
                <Route path='/signup' element={<SignUp />} />

                <Route
                  path='/payments'
                  element={
                    <PrivateRoute>
                      <Outlet />
                    </PrivateRoute>
                  }
                >
                  <Route index element={<Dashboard />} />

                  {PAYMENT_TABS.map((tab) => (
                    <Route
                      key={tab}
                      path={tab}
                      element={<PaymentsPage tab={tab} />}
                    />
                  ))}
                  <Route path='overdue' element={<OverdueRedirect />} />

                  <Route path='add' element={<AddInstallment />}></Route>
                  <Route path='edit/:id' element={<EditInstallment />}></Route>
                  <Route
                    path='details/:id'
                    element={<InstallmentDetails />}
                  ></Route>
                </Route>
                <Route
                  path='/labels'
                  element={
                    <PrivateRoute>
                      <LabelsPage />
                    </PrivateRoute>
                  }
                />
                <Route path='*' element={<NotFound />} />
              </Route>
            </Routes>
          </ModalsProvider>
        </DatesProvider>
      </MantineProvider>
    </>
  );
}

export default App;
