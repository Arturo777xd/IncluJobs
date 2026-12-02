/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */




import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import Login from './nav/login';
import Registro from './nav/registro';

import { AccesibilidadProvider } from './context/AccesibilidadContext';
import RecuperarPassword from './nav/RecuperarPassword';
import Inicio from './nav/inicio';
import Perfil from './nav/perfil';
import Capacitacion from './nav/capacitacion';
import Mensajes from './nav/mensajes';
import Postulaciones from './nav/postulaciones';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <AccesibilidadProvider>
      <NavigationContainer>
        <Stack.Navigator
  initialRouteName="Login"
  screenOptions={{
    headerShown: false,
    freezeOnBlur: true,
  }}
>
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="Registro" component={Registro} />
          <Stack.Screen name="RecuperarPassword" component={RecuperarPassword} />
          <Stack.Screen name="Inicio" component={Inicio} />
          <Stack.Screen name="Perfil" component={Perfil} />
          <Stack.Screen name="Capacitacion" component={Capacitacion} />
          <Stack.Screen name="Mensajes" component={Mensajes} />
          <Stack.Screen name="Postulaciones" component={Postulaciones} />
        </Stack.Navigator>
      </NavigationContainer>
    </AccesibilidadProvider>
  );
}



