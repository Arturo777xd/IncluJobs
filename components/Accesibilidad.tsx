
import React, { useState, useCallback, memo } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  Switch,
} from 'react-native';

import {
  useTemaAccesibilidad,
  useTamañoTexto,
  useAltoContraste,
  useReducirMovimiento,
  useAccesibilidadAcciones,
} from '../context/AccesibilidadContext';

import { Ionicons } from '@react-native-vector-icons/ionicons';

interface Props {
  variant?: 'login' | 'registro';
}

interface MenuProps {
  onClose: () => void;
}

// BOTÓN INDEPENDIENTE
const BotonAccesibilidad = memo(function BotonAccesibilidad({
  onPress,
  variant,
}: {
  onPress: () => void;
  variant: 'login' | 'registro';
}) {
  const tema = useTemaAccesibilidad();
  const claro = tema === 'claro';

  return (
    <Pressable
     style={[
  styles.loginButton,
  claro && { backgroundColor: '#405078' },
  variant === 'login' && styles.loginButtonHeader,
]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Opciones de accesibilidad"
    >
      <Ionicons
        name="accessibility-outline"
        size={23}
        color="#FFFFFF"
        style={{ marginRight: 7 }}
      />

      <Text style={styles.loginText}>
        Accesibilidad
      </Text>
    </Pressable>
  );
});

// MENÚ DE CONFIGURACIÓN
const MenuAccesibilidad = memo(function MenuAccesibilidad({
  onClose,
}: MenuProps) {

  const tema = useTemaAccesibilidad();
  const tamañoTexto = useTamañoTexto();
  const altoContraste = useAltoContraste();
  const reducirMovimiento = useReducirMovimiento();

  const {
    cambiarTema,
    aumentarTexto,
    disminuirTexto,
    alternarContraste,
    alternarMovimiento,
  } = useAccesibilidadAcciones();

  const oscuro = tema === 'oscuro';

  return (
    <View style={styles.overlay}>
      <View
        style={[
          styles.menu,
          { backgroundColor: oscuro ? '#1E293B' : '#FFFFFF' },
        ]}
      >

        {/* ENCABEZADO */}
        <View style={styles.header}>
          <Text
            style={[
              styles.title,
              { color: oscuro ? '#FFFFFF' : '#1E293B' },
            ]}
          >
            Accesibilidad
          </Text>

          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Cerrar accesibilidad"
          >
            <Text style={styles.close}>✕</Text>
          </Pressable>
        </View>

        {/* TAMAÑO DEL TEXTO */}
        <Text
          style={[
            styles.section,
            !oscuro && { color: '#405078' },
          ]}
        >
          Tamaño del texto
        </Text>

        <View style={styles.textControls}>

          <Pressable
            style={styles.control}
            onPress={disminuirTexto}
            accessibilityRole="button"
            accessibilityLabel="Disminuir tamaño del texto"
          >
            <Text style={styles.controlText}>A−</Text>
          </Pressable>

          <Text
            style={[
              styles.textSize,
              { color: oscuro ? '#FFFFFF' : '#1E293B' },
            ]}
          >
            {Math.round(tamañoTexto * 100)}%
          </Text>

          <Pressable
            style={styles.control}
            onPress={aumentarTexto}
            accessibilityRole="button"
            accessibilityLabel="Aumentar tamaño del texto"
          >
            <Text style={styles.controlText}>A+</Text>
          </Pressable>

        </View>

        {/* MODO OSCURO */}
        <View style={styles.option}>
          <Text style={[styles.optionText, oscuro && styles.darkText]}>
            Modo oscuro
          </Text>

          <Switch
            value={oscuro}
            onValueChange={valor =>
              cambiarTema(valor ? 'oscuro' : 'claro')
            }
          />
        </View>

        {/* ALTO CONTRASTE */}
        <View style={styles.option}>
          <Text style={[styles.optionText, oscuro && styles.darkText]}>
            Alto contraste
          </Text>

          <Switch
            value={altoContraste}
            onValueChange={alternarContraste}
          />
        </View>

        {/* REDUCIR MOVIMIENTO */}
        <View style={styles.option}>
          <Text style={[styles.optionText, oscuro && styles.darkText]}>
            Reducir movimiento
          </Text>

          <Switch
            value={reducirMovimiento}
            onValueChange={alternarMovimiento}
          />
        </View>

      </View>
    </View>
  );
});

// COMPONENTE PRINCIPAL
export default function Accesibilidad({ variant = 'registro' }: Props) {

  const [visible, setVisible] = useState(false);

  const abrir = useCallback(() => {
    setVisible(true);
  }, []);

  const cerrar = useCallback(() => {
    setVisible(false);
  }, []);

  return (
    <>
      <BotonAccesibilidad onPress={abrir} variant={variant} />

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={cerrar}
      >
        {visible && (
          <MenuAccesibilidad onClose={cerrar} />
        )}
      </Modal>
    </>
  );
}

// ESTILOS
const styles = StyleSheet.create({

  // BOTÓN
  loginButton: {
    minHeight: 48,
    marginTop: 20,
    backgroundColor: '#394665',
    borderRadius: 25,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#394665',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },

  loginText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },

  // MENÚ
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  menu: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 20,
    padding: 22,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },

  title: {
    fontSize: 22,
    fontWeight: 'bold',
  },

  close: {
    fontSize: 22,
    color: '#6B7280',
  },

  section: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6366F1',
    marginBottom: 12,
  },

  textControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  control: {
    width: 55,
    height: 42,
    borderRadius: 10,
    backgroundColor: '#E8E7F5',
    justifyContent: 'center',
    alignItems: 'center',
  },

  controlText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#394665',
  },

  textSize: {
    fontSize: 17,
    fontWeight: '600',
  },

  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 13,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },

  optionText: {
    fontSize: 15,
    color: '#1E293B',
  },

  darkText: {
    color: '#FFFFFF',
  },
  loginButtonHeader: {
  marginTop: 0,
  minHeight: 44,
},

});


