
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
} from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';

import { obtenerToken } from './sesion';
import {
  obtenerVacantesEmpresa,
  publicarVacante as enviarVacante,
} from './api';

export default function CrearVacante({ navigation }: any) {
  const [puesto, setPuesto] = useState('');
  const [ubicacion, setUbicacion] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [requisitos, setRequisitos] = useState('');
  const [prestaciones, setPrestaciones] = useState('');
  const [inclusion, setInclusion] = useState('');

  const [jornada, setJornada] = useState('Tiempo completo');
  const [modalidad, setModalidad] = useState('Presencial');
  const [contrato, setContrato] = useState('Tiempo indefinido');

  const [salarioMinimo, setSalarioMinimo] = useState('');
  const [salarioMaximo, setSalarioMaximo] = useState('');

  const [direccion, setDireccion] = useState('');
  const [latitud, setLatitud] = useState('');
  const [longitud, setLongitud] = useState('');

  const [procesando, setProcesando] = useState(false);

  const seleccionarOpcion = (
    opciones: string[],
    seleccion: string,
    cambiar: (valor: string) => void
  ) => (
    <View style={styles.opciones}>
      {opciones.map(opcion => (
        <Pressable
          key={opcion}
          style={[
            styles.opcion,
            seleccion === opcion && styles.opcionActiva,
          ]}
          onPress={() => cambiar(opcion)}
          accessibilityRole="button"
          accessibilityState={{ selected: seleccion === opcion }}
        >
          <Text
            style={[
              styles.textoOpcion,
              seleccion === opcion && styles.textoOpcionActivo,
            ]}
          >
            {opcion}
          </Text>
        </Pressable>
      ))}
    </View>
  );

  const publicar = async () => {
    if (
      !puesto.trim() ||
      !ubicacion.trim() ||
      !descripcion.trim() ||
      !requisitos.trim() ||
      !inclusion.trim() ||
      !direccion.trim() ||
      !salarioMinimo.trim() ||
      !salarioMaximo.trim() ||
      !latitud.trim() ||
      !longitud.trim()
    ) {
      Alert.alert(
        'Campos incompletos',
        'Completa todos los campos obligatorios antes de publicar.'
      );
      return;
    }

    const minimo = Number(salarioMinimo);
    const maximo = Number(salarioMaximo);
    const lat = Number(latitud);
    const lon = Number(longitud);

    if (
      !Number.isFinite(minimo) ||
      !Number.isFinite(maximo) ||
      minimo < 0 ||
      maximo < minimo
    ) {
      Alert.alert(
        'Salario no válido',
        'Comprueba que los salarios sean números válidos y que el máximo no sea menor que el mínimo.'
      );
      return;
    }

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      Alert.alert(
        'Ubicación no válida',
        'Comprueba las coordenadas de la dirección.'
      );
      return;
    }

    try {
      setProcesando(true);

      const token = await obtenerToken();

      if (!token) {
        throw new Error(
          'Tu sesión ha expirado. Inicia sesión nuevamente.'
        );
      }

      const estadoEmpresa = await obtenerVacantesEmpresa(token);

      if (estadoEmpresa.verificacion !== 'aprobada') {
        Alert.alert(
          'Empresa no autorizada',
          estadoEmpresa.verificacion === 'rechazada'
            ? 'La verificación de tu empresa fue rechazada.'
            : 'Tu empresa todavía está pendiente de verificación.'
        );
        return;
      }

      const datos = {
        puesto: puesto.trim(),
        ubicacion: ubicacion.trim(),
        modalidad,
        jornada,
        contrato,
        salarioMinimo: minimo,
        salarioMaximo: maximo,
        direccion: direccion.trim(),
        latitud: lat,
        longitud: lon,
        descripcion: descripcion.trim(),
        requisitos: requisitos.trim(),
        prestaciones: prestaciones.trim(),
        inclusion: inclusion.trim(),
      };

      const respuesta = await enviarVacante(token, datos);

      if (!respuesta.datos) {
        throw new Error(
          respuesta.mensaje ||
          'El servidor no confirmó la publicación.'
        );
      }

      Alert.alert(
        'Vacante publicada',
        'La vacante se publicó correctamente.',
        [
          {
            text: 'Aceptar',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert(
        'No se pudo publicar',
        error.message ||
        'Ocurrió un error al comunicarse con el servidor.'
      );
    } finally {
      setProcesando(false);
    }
  };

  return (
    <View style={styles.contenedor}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.encabezado}>
        <Pressable
          style={styles.botonRegresar}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Regresar"
        >
          <Ionicons name="arrow-back" size={23} color="#26314F" />
        </Pressable>

        <Text style={styles.tituloEncabezado}>
          Nueva vacante
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.contenido}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.tituloPrincipal}>
          Publicar una vacante
        </Text>

        <Text style={styles.subtitulo}>
          Comparte una nueva oportunidad laboral.
        </Text>

        <Text style={styles.etiqueta}>Nombre del puesto *</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej. Auxiliar administrativo"
          placeholderTextColor="#999"
          value={puesto}
          onChangeText={setPuesto}
        />

        <Text style={styles.etiqueta}>Ubicación (ciudad y estado) *</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej. Guadalajara, Jalisco"
          placeholderTextColor="#999"
          value={ubicacion}
          onChangeText={setUbicacion}
        />

        <Text style={styles.etiqueta}>Descripción *</Text>
        <TextInput
          style={[styles.input, styles.inputGrande]}
          placeholder="Describe las actividades del puesto..."
          placeholderTextColor="#999"
          multiline
          value={descripcion}
          onChangeText={setDescripcion}
          textAlignVertical="top"
        />

        <Text style={styles.etiqueta}>Requisitos *</Text>
        <TextInput
          style={[styles.input, styles.inputGrande]}
          placeholder="Escribe los requisitos necesarios..."
          placeholderTextColor="#999"
          multiline
          value={requisitos}
          onChangeText={setRequisitos}
          textAlignVertical="top"
        />

        <Text style={styles.etiqueta}>Tipo de jornada</Text>
        {seleccionarOpcion(
          ['Tiempo completo', 'Medio tiempo'],
          jornada,
          setJornada
        )}

        <Text style={styles.etiqueta}>Modalidad de trabajo</Text>
        {seleccionarOpcion(
          ['Presencial', 'Remoto', 'Híbrido'],
          modalidad,
          setModalidad
        )}

        <Text style={styles.etiqueta}>Tipo de contrato</Text>
        {seleccionarOpcion(
          [
            'Tiempo indefinido',
            'Tiempo determinado',
            'Prácticas profesionales',
          ],
          contrato,
          setContrato
        )}

        <Text style={styles.etiqueta}>
          Salario mínimo mensual (MXN) *
        </Text>
        <TextInput
          style={styles.input}
          placeholder="Ej. 8000"
          placeholderTextColor="#999"
          keyboardType="numeric"
          value={salarioMinimo}
          onChangeText={setSalarioMinimo}
        />

        <Text style={styles.etiqueta}>
          Salario máximo mensual (MXN) *
        </Text>
        <TextInput
          style={styles.input}
          placeholder="Ej. 12000"
          placeholderTextColor="#999"
          keyboardType="numeric"
          value={salarioMaximo}
          onChangeText={setSalarioMaximo}
        />

        <Text style={styles.etiqueta}>
          Dirección del centro de trabajo *
        </Text>
        <TextInput
          style={styles.input}
          placeholder="Calle, número, colonia..."
          placeholderTextColor="#999"
          value={direccion}
          onChangeText={setDireccion}
        />

        <Text style={styles.etiqueta}>Latitud *</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej. 20.6597"
          placeholderTextColor="#999"
          keyboardType="numeric"
          value={latitud}
          onChangeText={setLatitud}
        />

        <Text style={styles.etiqueta}>Longitud *</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej. -103.3496"
          placeholderTextColor="#999"
          keyboardType="numeric"
          value={longitud}
          onChangeText={setLongitud}
        />

        <View style={styles.avisoUbicacion}>
          <Ionicons
            name="location-outline"
            size={23}
            color="#414D72"
          />
          <Text style={styles.textoAviso}>
            Las coordenadas permiten identificar la ubicación del centro
            de trabajo. El selector de mapa se integrará posteriormente.
          </Text>
        </View>

        <Text style={styles.etiqueta}>Prestaciones</Text>
        <TextInput
          style={[styles.input, styles.inputGrande]}
          placeholder="Describe las prestaciones que ofrece la empresa..."
          placeholderTextColor="#999"
          multiline
          value={prestaciones}
          onChangeText={setPrestaciones}
          textAlignVertical="top"
        />

        <Text style={styles.etiqueta}>
          Inclusión y adaptaciones disponibles *
        </Text>
        <TextInput
          style={[styles.input, styles.inputGrande]}
          placeholder="Describe las adaptaciones y condiciones de accesibilidad..."
          placeholderTextColor="#999"
          multiline
          value={inclusion}
          onChangeText={setInclusion}
          textAlignVertical="top"
        />

        <Pressable
          style={[
            styles.botonPublicar,
            procesando && styles.botonDeshabilitado,
          ]}
          onPress={publicar}
          disabled={procesando}
          accessibilityRole="button"
          accessibilityLabel="Publicar vacante"
          accessibilityState={{ disabled: procesando }}
        >
          <Ionicons
            name="add-circle-outline"
            size={21}
            color="#FFFFFF"
          />
          <Text style={styles.textoBoton}>
            {procesando ? 'Publicando...' : 'Publicar vacante'}
          </Text>
        </Pressable>

        <Text style={styles.nota}>
          * Campos obligatorios.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#F5F5FC',
  },
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
  },
  botonRegresar: {
    padding: 5,
    marginRight: 12,
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
  },
  tituloEncabezado: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#26314F',
  },
  contenido: {
    padding: 20,
    paddingBottom: 40,
  },
  tituloPrincipal: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#26314F',
    marginBottom: 7,
  },
  subtitulo: {
    fontSize: 13,
    color: '#858BA0',
    marginBottom: 25,
  },
  etiqueta: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#26314F',
    marginBottom: 9,
    marginTop: 15,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E9E9F1',
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
    color: '#26314F',
    minHeight: 48,
  },
  inputGrande: {
    minHeight: 105,
  },
  opciones: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  opcion: {
    borderWidth: 1,
    borderColor: '#DADCE8',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 11,
    backgroundColor: '#FFFFFF',
    minHeight: 44,
    justifyContent: 'center',
  },
  opcionActiva: {
    backgroundColor: '#414D72',
    borderColor: '#414D72',
  },
  textoOpcion: {
    color: '#414D72',
    fontSize: 12,
  },
  textoOpcionActivo: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  avisoUbicacion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#EDEFFA',
    padding: 14,
    borderRadius: 13,
    marginTop: 20,
  },
  textoAviso: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: '#414D72',
  },
  botonPublicar: {
    backgroundColor: '#414D72',
    borderRadius: 25,
    minHeight: 52,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginTop: 25,
  },
  botonDeshabilitado: {
    opacity: 0.6,
  },
  textoBoton: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  nota: {
    fontSize: 11,
    color: '#858BA0',
    marginTop: 13,
    textAlign: 'center',
  },
});
