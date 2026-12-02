import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Pressable,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import RegistroCandidato from '../components/RegistroCandidato';
import RegistroEmpresa from '../components/RegistroEmpresa';
import Accesibilidad from '../components/Accesibilidad';
import { useAccesibilidad } from '../context/AccesibilidadContext';

export default function Registro() {
  const navigation = useNavigation<any>();
  const [tipoCuenta, setTipoCuenta] = React.useState('candidato');
  const { tema, tamañoTexto } = useAccesibilidad();

const oscuro = tema === 'oscuro';

const colores = oscuro
  ? {
      fondo: '#252D49',
      tarjeta: '#212B49',
      campo: '#252F4D',
      boton: '#405078',
      textoBoton: '#F1F2FA',
      texto: '#F1F2FA',
      textoSecundario: '#C4CADB',
      morado: '#C8B4FF',
      borde: '#596783',
      decoracion: '#394665',
      icono: '#D5D9EA',
    }
  : {
      fondo: '#F8F7FF',
      tarjeta: '#FFFFFF',
      campo: '#F8F7FF',
      boton: '#405078',
      textoBoton: '#FFFFFF',
      texto: '#1E293B',
      textoSecundario: '#6B7280',
      morado: '#405078',
      borde: '#E5E7EB',
      decoracion: '#E8E7F5',
      icono: '#405078',
    };

const texto = (tamaño: number) => ({
  fontSize: tamaño * tamañoTexto,
});


  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colores.fondo }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View>

          {/* regresar */}
          <Pressable
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Regresar al inicio de sesión"
          >
           <Text style={[styles.backText, texto(16), { color: colores.morado }]}> ← Regresar </Text>
          </Pressable>

          {/* encabezado */}
          <View style={styles.header}>
           <Text style={[styles.logo, texto(24), { color: colores.texto }]}> IncluJobs </Text> 

          <Accesibilidad variant="registro" />
          
          </View>

          {/* titulo */}
          <View style={styles.titleContainer}>
            <Text style={[styles.title, texto(30), { color: colores.texto }]}> Crear Cuenta </Text>
            <Text style={[styles.subtitle, texto(16), { color: colores.textoSecundario }]}>
              Empieza con lo esencial
            </Text>
          </View>

          {/* selector */}
          <View style={styles.selectorContainer}>
            <Text style={[styles.label, texto(15), { color: colores.texto }]}>
              ¿Qué deseas hacer?
            </Text>

            <View
  style={[
    styles.selector,
    {
      backgroundColor: oscuro ? colores.campo : colores.decoracion,
      borderColor: colores.borde,
      borderWidth: 1,
    },
  ]}
>
              <Pressable
                onPress={() => setTipoCuenta('candidato')}
                style={[
                  styles.option,
                  tipoCuenta === 'candidato' && styles.optionSelected,
                  tipoCuenta === 'candidato' && { backgroundColor: colores.boton },
                ]}
              >
                <Text
  style={[
    styles.optionText,
    texto(14),
    tipoCuenta === 'candidato' && styles.optionTextSelected,
    {
      color: tipoCuenta === 'candidato'
        ? colores.textoBoton
        : colores.textoSecundario,
    },
  ]}
>
  Busco empleo
</Text>
              </Pressable>

              <Pressable
                onPress={() => setTipoCuenta('empresa')}
                style={[
                  styles.option,
                  tipoCuenta === 'empresa' && styles.optionSelected,
                  tipoCuenta === 'empresa' && { backgroundColor: colores.boton },
                ]}
              >
                <Text
  style={[
    styles.optionText,
    texto(14),
    tipoCuenta === 'empresa' && styles.optionTextSelected,
    {
      color: tipoCuenta === 'empresa'
        ? colores.textoBoton
        : colores.textoSecundario,
    },
  ]}
>
  Soy empresa
</Text>
              </Pressable>
            </View>
          </View>

          {/* formularios */}
          {tipoCuenta === 'candidato' ? (
            <RegistroCandidato 
            colores={colores}
            texto={texto}
            />
          ) : (
            <RegistroEmpresa
             colores={colores}
             texto={texto}
             />
          )}

          <View style={styles.loginContainer}>
  <Text
    style={[
      styles.loginText,
      texto(14),
      { color: colores.textoSecundario },
    ]}
  >
    ¿Ya tienes cuenta?
  </Text>

  <Pressable
    onPress={() => navigation.navigate('Login')}
    accessibilityRole="button"
    accessibilityLabel="Iniciar sesión"
  >
    <Text
      style={[
        styles.loginLink,
        texto(14),
        { color: colores.morado },
      ]}
    >
      Inicia sesión
    </Text>
  </Pressable>
</View>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F7FF',
  },

  content: {
    flexGrow: 1,
    padding: 24,
  },

  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
    marginBottom: 15,
  },

  backText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#394665',
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 35,
  },

  logo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
  },

  accessibilityButton: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: '#E8E7F5',
    justifyContent: 'center',
    alignItems: 'center',
  },

  accessibilityIcon: {
    fontSize: 23,
  },

  titleContainer: {
    marginBottom: 25,
  },

  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 8,
  },

  subtitle: {
    fontSize: 16,
    color: '#6B7280',
  },

  selectorContainer: {
    marginBottom: 25,
  },

  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 12,
  },

  selector: {
    flexDirection: 'row',
    backgroundColor: '#E8E7F5',
    borderRadius: 15,
    padding: 5,
  },

  option: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },

  optionSelected: {
    backgroundColor: '#394665',
  },

  optionText: {
    color: '#6B7280',
    fontWeight: '600',
  },

  optionTextSelected: {
    color: '#FFFFFF',
  },
  loginContainer: {
  flexDirection: 'row',
  justifyContent: 'center',
  alignItems: 'center',
  flexWrap: 'wrap',
  marginTop: 15,
  marginBottom: 25,
},

loginText: {
  marginRight: 5,
},

loginLink: {
  fontWeight: 'bold',
},


});

