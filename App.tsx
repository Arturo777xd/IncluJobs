/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */


import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import Login from './nav/login';
import Registro from './nav/registro';
import RecuperarPassword from './nav/RecuperarPassword';

import Inicio from './nav/inicio';
import Perfil from './nav/perfil';
import Capacitacion from './nav/capacitacion';
import Mensajes from './nav/mensajes';
import Postulaciones from './nav/postulaciones';
import Empresa from './nav/empresa';
import CrearVacante from './nav/CrearVacante';
import Admin from './nav/admin';
import DetalleVacante from './nav/DetalleVacante';
import Guardadas from './nav/Guardadas';
import PerfilCandidato from './nav/PerfilCandidato';

import { AccesibilidadProvider } from './context/AccesibilidadContext';
import { VacantesGuardadasProvider } from './context/VacantesGuardadasContext';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function NavegacionPrincipal() {
  return (
    <Tab.Navigator
      initialRouteName="Inicio"
      backBehavior="initialRoute"
      screenOptions={{
        headerShown: false,
      }}
      tabBar={() => null}
    >
      <Tab.Screen name="Inicio" component={Inicio} />
      <Tab.Screen name="Capacitacion" component={Capacitacion} />
      <Tab.Screen name="Mensajes" component={Mensajes} />
      <Tab.Screen name="Postulaciones" component={Postulaciones} />
      <Tab.Screen name="Perfil" component={Perfil} />
      
    </Tab.Navigator>
  );
}



export default function App() {
  return (
    <AccesibilidadProvider>
      <VacantesGuardadasProvider>
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName="Login"
            screenOptions={{
              headerShown: false,
            }}
          >
            <Stack.Screen name="Login" component={Login} />
            <Stack.Screen name="Registro" component={Registro} />
            <Stack.Screen
              name="RecuperarPassword"
              component={RecuperarPassword}
            />
            <Stack.Screen
              name="Principal"
              component={NavegacionPrincipal}
            />
            <Stack.Screen name="Empresa" component={Empresa} />
            <Stack.Screen name="Admin" component={Admin} />
            <Stack.Screen
              name="CrearVacante"
              component={CrearVacante}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="DetalleVacante"
              component={DetalleVacante}
              options={{ headerShown: false }}
            />
            <Stack.Screen name="PerfilCandidato" component={PerfilCandidato} options={{ headerShown: false }}/>
            <Stack.Screen
  name="Guardadas"
  component={Guardadas}
  options={{ headerShown: false }}
/>
          </Stack.Navigator>
        </NavigationContainer>
      </VacantesGuardadasProvider>
    </AccesibilidadProvider>
  );
}




