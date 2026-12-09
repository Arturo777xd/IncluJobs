
import React, { memo, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@react-native-vector-icons/ionicons';

type Seccion =
  | 'Inicio'
  | 'Capacitacion'
  | 'Mensajes'
  | 'Postulaciones'
  | 'Guardadas'
  | 'Perfil';

type Colores = {
  barra: string;
  borde: string;
  tarjetaSecundaria: string;
  texto: string;
  icono: string;
  morado: string;
};

interface Props {
  activa: Seccion;
  colores: Colores;
  escala: number;
}

const OPCIONES = [
  {
    id: 'Inicio',
    nombre: 'Inicio',
    icono: 'home-outline',
    iconoActivo: 'home',
  },
  {
    id: 'Capacitacion',
    nombre: 'Capacitación',
    icono: 'school-outline',
    iconoActivo: 'school',
  },
  {
    id: 'Mensajes',
    nombre: 'Mensajes',
    icono: 'chatbubble-outline',
    iconoActivo: 'chatbubble',
  },
  {
    id: 'Postulaciones',
    nombre: 'Postulaciones',
    icono: 'briefcase-outline',
    iconoActivo: 'briefcase',
  },
  
  {
    id: 'Perfil',
    nombre: 'Mi perfil',
    icono: 'person-outline',
    iconoActivo: 'person',
  },
] as const;

function NavegacionInferior({
  activa,
  colores,
  escala,
}: Props) {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

 const navegar = useCallback(
  (seccion: Seccion) => {
    if (seccion === activa) return;

    switch (seccion) {
      case 'Inicio':
        navigation.navigate('Inicio');
        break;

      case 'Capacitacion':
        navigation.navigate('Capacitacion');
        break;

      case 'Perfil':
        navigation.navigate('Perfil');
        break;

      case 'Mensajes':
        navigation.navigate('Mensajes');
        break;

      case 'Postulaciones':
        navigation.navigate('Postulaciones');
        break;
    }
  },
  [activa, navigation]
);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colores.barra,
          borderColor: colores.borde,
          marginBottom: Math.max(insets.bottom + 8, 18),
        },
      ]}
    >
      {OPCIONES.map(opcion => {
        const seleccionada = activa === opcion.id;

        return (
          <Pressable
            key={opcion.id}
            style={[
              styles.item,
              seleccionada && styles.itemActivo,
              seleccionada && {
                backgroundColor: colores.tarjetaSecundaria,
              },
            ]}
            onPress={() => navegar(opcion.id)}
            accessibilityRole="button"
            accessibilityLabel={opcion.nombre}
            accessibilityState={{
              selected: seleccionada,
            }}
          >
            <Ionicons
              name={
                seleccionada
                  ? opcion.iconoActivo
                  : opcion.icono
              }
              size={22}
              color={
                seleccionada
                  ? colores.morado
                  : colores.icono
              }
            />

            <Text
              numberOfLines={2}
              style={[
                styles.label,
                {
                  color: seleccionada
                    ? colores.morado
                    : colores.texto,
                  fontSize: 9 * escala,
                  fontWeight: seleccionada ? '800' : '600',
                },
              ]}
            >
              {opcion.nombre}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default memo(NavegacionInferior);
  
const styles = StyleSheet.create({
  container: {
    height: 65,
    borderWidth: 1,
    borderRadius: 22,
    marginHorizontal: 12,
    marginTop: 8,
    paddingHorizontal: 3,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#394665',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.10,
    shadowRadius: 5,
  },

  item: {
    flex: 1,
    minWidth: 0,
    minHeight: 53,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 1,
  },

  itemActivo: {
    borderRadius: 15,
  },

  label: {
    marginTop: 3,
    textAlign: 'center',
  },
});
