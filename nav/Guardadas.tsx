
import React from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';

import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  useTemaAccesibilidad,
  useTamañoTexto,
} from '../context/AccesibilidadContext';

import { useVacantesGuardadas } from '../context/VacantesGuardadasContext';

export default function Guardadas() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  const tema = useTemaAccesibilidad();
  const tamañoTexto = useTamañoTexto();

  const oscuro = tema === 'oscuro';

  const {
    vacantesGuardadas,
    cargandoGuardadas,
    quitarVacante,
  } = useVacantesGuardadas();

  const colores = oscuro
    ? {
        fondo: '#252D49',
        tarjeta: '#394665',
        tarjetaSecundaria: '#465274',
        texto: '#F1F2FA',
        secundario: '#AAB7D0',
        borde: '#596A9F',
        boton: '#596A9F',
        icono: '#C4B5FD',
      }
    : {
        fondo: '#F1F3F7',
        tarjeta: '#FFFFFF',
        tarjetaSecundaria: '#F1F3F7',
        texto: '#1E293B',
        secundario: '#64748B',
        borde: '#D5DCE8',
        boton: '#405078',
        icono: '#405078',
      };

  const texto = (tamaño: number) => ({
    fontSize: tamaño * tamañoTexto,
  });

  const verVacante = (vacante: any) => {
    navigation.navigate('DetalleVacante', { vacante });
  };

  const eliminarVacante = (id: string, puesto: string) => {
    Alert.alert(
      'Quitar vacante',
      `¿Quieres quitar "${puesto}" de tus vacantes guardadas?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Quitar',
          style: 'destructive',
          onPress: async () => {
            try {
              await quitarVacante(id);
            } catch {
              Alert.alert(
                'Error',
                'No se pudo quitar la vacante. Inténtalo nuevamente.'
              );
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: colores.fondo },
      ]}
    >
      <StatusBar
        barStyle={oscuro ? 'light-content' : 'dark-content'}
      />

      <View style={styles.container}>

        {/* ENCABEZADO */}
        <View style={styles.header}>
          <TouchableOpacity
            style={[
              styles.botonRegresar,
              {
                backgroundColor: colores.tarjeta,
                borderColor: colores.borde,
              },
            ]}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Regresar"
          >
            <Ionicons
              name="arrow-back"
              size={23}
              color={colores.texto}
            />
          </TouchableOpacity>

          <View style={styles.encabezadoTexto}>
            <Text
              style={[
                styles.titulo,
                texto(25),
                { color: colores.texto },
              ]}
            >
              Vacantes guardadas
            </Text>

            <Text
              style={[
                styles.subtitulo,
                texto(14),
                { color: colores.secundario },
              ]}
            >
              Consulta los empleos que te interesan.
            </Text>
          </View>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.contenido,
            { paddingBottom: 30 + insets.bottom },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* CONTADOR */}
          <View
            style={[
              styles.contadorContenedor,
              {
                backgroundColor: colores.tarjeta,
                borderColor: colores.borde,
              },
            ]}
          >
            <Ionicons
              name="bookmark"
              size={20}
              color={colores.icono}
            />

            <Text
              style={[
                styles.contador,
                texto(14),
                { color: colores.texto },
              ]}
            >
              {vacantesGuardadas.length}{' '}
              {vacantesGuardadas.length === 1
                ? 'vacante guardada'
                : 'vacantes guardadas'}
            </Text>
          </View>

          {cargandoGuardadas ? (

            <View style={styles.vacio}>
              <Text
                style={[
                  styles.vacioTexto,
                  texto(14),
                  { color: colores.secundario },
                ]}
              >
                Cargando vacantes guardadas...
              </Text>
            </View>

          ) : vacantesGuardadas.length === 0 ? (

            <View
              style={[
                styles.vacio,
                {
                  backgroundColor: colores.tarjeta,
                  borderColor: colores.borde,
                },
              ]}
            >
              <View
                style={[
                  styles.iconoVacio,
                  { backgroundColor: colores.tarjetaSecundaria },
                ]}
              >
                <Ionicons
                  name="bookmark-outline"
                  size={42}
                  color={colores.icono}
                />
              </View>

              <Text
                style={[
                  styles.vacioTitulo,
                  texto(18),
                  { color: colores.texto },
                ]}
              >
                Aún no tienes vacantes guardadas
              </Text>

              <Text
                style={[
                  styles.vacioTexto,
                  texto(14),
                  { color: colores.secundario },
                ]}
              >
                Guarda las oportunidades laborales que te interesen para
                consultarlas después.
              </Text>

              <TouchableOpacity
                style={[
                  styles.botonInicio,
                  { backgroundColor: colores.boton },
                ]}
                onPress={() =>
                  navigation.navigate('Principal', {
                    screen: 'Inicio',
                  })
                }
              >
                <Ionicons
                  name="search-outline"
                  size={19}
                  color="#FFFFFF"
                />

                <Text style={styles.botonTexto}>
                  Explorar vacantes
                </Text>
              </TouchableOpacity>
            </View>

          ) : (

            vacantesGuardadas.map(vacante => (
              <View
                key={vacante.id}
                style={[
                  styles.tarjeta,
                  {
                    backgroundColor: colores.tarjeta,
                    borderColor: colores.borde,
                  },
                ]}
              >
                {/* PUESTO Y EMPRESA */}
                <View style={styles.encabezadoTarjeta}>
                  <View style={styles.iconoEmpresa}>
                    <Ionicons
                      name="briefcase-outline"
                      size={25}
                      color={colores.icono}
                    />
                  </View>

                  <View style={styles.informacionPrincipal}>
                    <Text
                      style={[
                        styles.puesto,
                        texto(17),
                        { color: colores.texto },
                      ]}
                    >
                      {vacante.puesto}
                    </Text>

                    <Text
                      style={[
                        styles.empresa,
                        texto(14),
                        { color: colores.secundario },
                      ]}
                    >
                      {vacante.empresa}
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.separador,
                    { backgroundColor: colores.borde },
                  ]}
                />

                {/* UBICACIÓN */}
                <View style={styles.filaDetalle}>
                  <Ionicons
                    name="location-outline"
                    size={19}
                    color={colores.icono}
                  />

                  <Text
                    style={[
                      styles.detalle,
                      texto(13),
                      { color: colores.secundario },
                    ]}
                  >
                    {vacante.ubicacion || 'Ubicación no especificada'}
                  </Text>
                </View>

                {/* SALARIO */}
                <View style={styles.filaDetalle}>
                  <Ionicons
                    name="cash-outline"
                    size={19}
                    color={colores.icono}
                  />

                  <Text
                    style={[
                      styles.salario,
                      texto(14),
                      { color: colores.texto },
                    ]}
                  >
                    {vacante.salario || 'Salario no especificado'}
                  </Text>
                </View>

                {/* CARACTERÍSTICAS */}
                <View style={styles.etiquetas}>
                  {[
                    vacante.modalidad,
                    vacante.jornada,
                    vacante.contrato,
                  ]
                    .filter(Boolean)
                    .map((dato: string, index: number) => (
                      <View
                        key={`${dato}-${index}`}
                        style={[
                          styles.etiqueta,
                          {
                            backgroundColor: colores.tarjetaSecundaria,
                            borderColor: colores.borde,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.etiquetaTexto,
                            texto(12),
                            { color: colores.texto },
                          ]}
                        >
                          {dato}
                        </Text>
                      </View>
                    ))}
                </View>

                {/* DESCRIPCIÓN */}
                {!!vacante.descripcion && (
                  <Text
                    numberOfLines={2}
                    style={[
                      styles.descripcion,
                      texto(13),
                      { color: colores.secundario },
                    ]}
                  >
                    {vacante.descripcion}
                  </Text>
                )}

                {/* BOTONES */}
                <View style={styles.botones}>
                  <TouchableOpacity
                    style={[
                      styles.verBoton,
                      { backgroundColor: colores.boton },
                    ]}
                    onPress={() => verVacante(vacante)}
                    accessibilityRole="button"
                    accessibilityLabel={`Ver vacante ${vacante.puesto}`}
                  >
                    <Text style={styles.botonTexto}>
                      Ver vacante
                    </Text>

                    <Ionicons
                      name="arrow-forward"
                      size={17}
                      color="#FFFFFF"
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.quitarBoton,
                      {
                        borderColor: colores.borde,
                        backgroundColor: colores.tarjetaSecundaria,
                      },
                    ]}
                    onPress={() =>
                      eliminarVacante(vacante.id, vacante.puesto)
                    }
                    accessibilityRole="button"
                    accessibilityLabel={`Quitar ${vacante.puesto} de guardadas`}
                  >
                    <Ionicons
                      name="bookmark"
                      size={20}
                      color={colores.icono}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            ))

          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },

  container: {
    flex: 1,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 18,
    gap: 13,
  },

  botonRegresar: {
    width: 43,
    height: 43,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  encabezadoTexto: {
    flex: 1,
  },

  titulo: {
    fontWeight: '800',
  },

  subtitulo: {
    marginTop: 5,
  },

  scroll: {
    flex: 1,
  },

  contenido: {
    paddingHorizontal: 20,
    paddingTop: 5,
  },

  contadorContenedor: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 10,
    gap: 9,
    marginBottom: 16,
  },

  contador: {
    fontWeight: '700',
  },

  tarjeta: {
    borderWidth: 1,
    borderRadius: 19,
    padding: 17,
    marginBottom: 15,
    elevation: 3,
    shadowColor: '#394665',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },

  encabezadoTarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  iconoEmpresa: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#596A9F18',
    justifyContent: 'center',
    alignItems: 'center',
  },

  informacionPrincipal: {
    flex: 1,
  },

  puesto: {
    fontWeight: '800',
    marginBottom: 4,
  },

  empresa: {
    fontWeight: '500',
  },

  separador: {
    height: 1,
    marginVertical: 15,
  },

  filaDetalle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 10,
  },

  detalle: {
    flex: 1,
  },

  salario: {
    fontWeight: '800',
  },

  etiquetas: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 3,
  },

  etiqueta: {
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },

  etiquetaTexto: {
    fontWeight: '600',
  },

  descripcion: {
    lineHeight: 20,
    marginTop: 13,
  },

  botones: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 17,
    gap: 10,
  },

  verBoton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 12,
    paddingHorizontal: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
  },

  quitarBoton: {
    width: 46,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  botonTexto: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },

  vacio: {
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 22,
    paddingVertical: 40,
  },

  iconoVacio: {
    width: 80,
    height: 80,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },

  vacioTitulo: {
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 18,
  },

  vacioTexto: {
    textAlign: 'center',
    lineHeight: 21,
    marginTop: 9,
  },

  botonInicio: {
    minHeight: 46,
    borderRadius: 13,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
    marginTop: 22,
  },
});
