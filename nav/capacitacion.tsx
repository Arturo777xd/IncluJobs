
import React, {
  memo,
  useState,
  useMemo,
  useCallback,
  useEffect,
} from 'react';

import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  FlatList,
  ScrollView,
  StatusBar,
  Keyboard,
  Alert,
  ActivityIndicator,
  Linking,
} from 'react-native';

import { Ionicons } from '@react-native-vector-icons/ionicons';

import Accesibilidad from '../components/Accesibilidad';
import NavegacionInferior from '../components/NavegacionInferior';

import {
  useTemaAccesibilidad,
  useTamañoTexto,
  useAltoContraste,
} from '../context/AccesibilidadContext';

import { obtenerCursos } from './api';

// --------------------------------------------------
// TIPOS
// --------------------------------------------------

type Curso = {
  id: string;
  titulo: string;
  proveedor: string;
  descripcion: string;
  categoria: string;
  nivel: string;
  duracion: string;
  precio: string;
  enlace: string;
  icono: React.ComponentProps<typeof Ionicons>['name'];
};

type Palette = {
  fondo: string;
  tarjeta: string;
  campo: string;
  boton: string;
  textoBoton: string;
  texto: string;
  secundario: string;
  borde: string;
  icono: string;
  morado: string;
  barra: string;
  tarjetaSecundaria: string;
  seleccionado: string;
};

// --------------------------------------------------
// CATEGORÍAS
// --------------------------------------------------

const CATEGORIAS = [
  'Todos',
  'Tecnología',
  'Idiomas',
  'Empleabilidad',
  'Administración',
];

// --------------------------------------------------
// CONVERTIR CATEGORÍAS DE LA API
// --------------------------------------------------

function obtenerCategoria(categoria: string): string {
  const categorias: Record<string, string> = {
    tecnologia: 'Tecnología',
    idiomas: 'Idiomas',
    empleabilidad: 'Empleabilidad',
    administracion: 'Administración',
  };

  return categorias[categoria?.toLowerCase()] || categoria;
}

// --------------------------------------------------
// CONVERTIR ICONOS DE LA API
// --------------------------------------------------

function obtenerIcono(
  icono: string
): Curso['icono'] {

  switch (icono) {
    case 'bi-code-slash':
      return 'code-slash-outline';

    case 'bi-laptop':
      return 'laptop-outline';

    case 'bi-translate':
      return 'language-outline';

    case 'bi-person-video':
      return 'person-outline';

    case 'bi-file-earmark-person':
      return 'document-text-outline';

    case 'bi-file-earmark-spreadsheet':
      return 'document-outline';

    default:
      return 'school-outline';
  }
}

// --------------------------------------------------
// TARJETA DE CURSO
// --------------------------------------------------

interface CourseCardProps {
  curso: Curso;
  colores: Palette;
  escala: number;
  onAccess: (curso: Curso) => void;
}

const CourseCard = memo(function CourseCard({
  curso,
  colores,
  escala,
  onAccess,
}: CourseCardProps) {

  return (
    <View
      style={[
        styles.courseCard,
        {
          backgroundColor: colores.tarjeta,
          borderColor: colores.borde,
        },
      ]}
    >

      {/* IMAGEN DEL CURSO */}
      <View
        style={[
          styles.courseImage,
          {
            backgroundColor: colores.campo,
            borderColor: colores.borde,
          },
        ]}
      >
        <Ionicons
          name={curso.icono}
          size={48}
          color={colores.morado}
        />
      </View>

      {/* INFORMACIÓN */}
      <Text
        style={[
          styles.courseTitle,
          {
            color: colores.texto,
            fontSize: 17 * escala,
          },
        ]}
      >
        {curso.titulo}
      </Text>

      <Text
        style={[
          styles.provider,
          {
            color: colores.secundario,
            fontSize: 13 * escala,
          },
        ]}
      >
        {curso.proveedor}
      </Text>

      <Text
        style={[
          styles.courseDescription,
          {
            color: colores.secundario,
            fontSize: 13 * escala,
          },
        ]}
      >
        {curso.descripcion}
      </Text>

      {/* NIVEL Y DURACIÓN */}
      <View style={styles.courseMetadata}>

        <View style={styles.metadataItem}>
          <Ionicons
            name="bar-chart-outline"
            size={16}
            color={colores.icono}
          />

          <Text
            style={[
              styles.metadataText,
              {
                color: colores.secundario,
                fontSize: 12 * escala,
              },
            ]}
          >
            {curso.nivel}
          </Text>
        </View>

        <View style={styles.metadataItem}>
          <Ionicons
            name="time-outline"
            size={16}
            color={colores.icono}
          />

          <Text
            style={[
              styles.metadataText,
              {
                color: colores.secundario,
                fontSize: 12 * escala,
              },
            ]}
          >
            {curso.duracion}
          </Text>
        </View>

      </View>

      {/* PRECIO */}
      <Text
        style={[
          styles.freeText,
          {
            color: colores.morado,
            fontSize: 14 * escala,
          },
        ]}
      >
        {curso.precio}
      </Text>

      {/* ACCESO */}
      <Pressable
        style={[
          styles.accessButton,
          {
            backgroundColor: colores.campo,
            borderColor: colores.borde,
          },
        ]}
        onPress={() => onAccess(curso)}
        accessibilityRole="button"
        accessibilityLabel={`Acceder al curso ${curso.titulo}`}
      >
        <Text
          style={[
            styles.accessButtonText,
            {
              color: colores.morado,
              fontSize: 13 * escala,
            },
          ]}
        >
          Acceder al curso
        </Text>

        <Ionicons
          name="open-outline"
          size={17}
          color={colores.morado}
        />
      </Pressable>

    </View>
  );
});

// --------------------------------------------------
// BOTÓN DE CATEGORÍA
// --------------------------------------------------

interface CategoryProps {
  nombre: string;
  seleccionada: boolean;
  colores: Palette;
  escala: number;
  onPress: (nombre: string) => void;
}

const CategoryButton = memo(function CategoryButton({
  nombre,
  seleccionada,
  colores,
  escala,
  onPress,
}: CategoryProps) {

  return (
    <Pressable
      onPress={() => onPress(nombre)}
      style={[
        styles.categoryButton,
        {
          backgroundColor: seleccionada
            ? colores.morado
            : colores.campo,
          borderColor: seleccionada
            ? colores.morado
            : colores.borde,
        },
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected: seleccionada }}
    >
      <Text
        style={{
          color: seleccionada
            ? colores.seleccionado
            : colores.texto,
          fontSize: 12 * escala,
          fontWeight: '700',
        }}
      >
        {nombre}
      </Text>
    </Pressable>
  );
});

// --------------------------------------------------
// PANTALLA CAPACITACIÓN
// --------------------------------------------------

export default function Capacitacion() {

  // ACCESIBILIDAD
  const tema = useTemaAccesibilidad();
  const tamañoTexto = useTamañoTexto();
  const altoContraste = useAltoContraste();

  const oscuro = tema === 'oscuro';
  const escala = tamañoTexto;

  // COLORES
  const colores = useMemo<Palette>(
    () =>
      oscuro
        ? {
            fondo: '#252D49',
            tarjeta: '#212B49',
            campo: '#394665',
            boton: '#596A9F',
            textoBoton: '#FFFFFF',
            texto: altoContraste ? '#FFFFFF' : '#F1F2FA',
            secundario: altoContraste ? '#FFFFFF' : '#C4CADB',
            borde: altoContraste ? '#FFFFFF' : '#596783',
            icono: '#D5D9EA',
            morado: '#C8B4FF',
            barra: '#202A47',
            tarjetaSecundaria: '#2E395A',
            seleccionado: '#202A47',
          }
        : {
            fondo: '#F0EFFF',
            tarjeta: '#F8F7FF',
            campo: '#FFFFFF',
            boton: '#405078',
            textoBoton: '#FFFFFF',
            texto: altoContraste ? '#000000' : '#1E293B',
            secundario: altoContraste ? '#333333' : '#6B7280',
            borde: altoContraste ? '#394665' : '#E5E7EB',
            icono: '#405078',
            morado: '#405078',
            barra: '#F8F7FF',
            tarjetaSecundaria: '#FFFFFF',
            seleccionado: '#FFFFFF',
          },
    [oscuro, altoContraste]
  );

  // --------------------------------------------------
  // ESTADOS
  // --------------------------------------------------

  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('Todos');

  const [cursos, setCursos] = useState<Curso[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // --------------------------------------------------
  // CARGAR CURSOS DESDE LA API
  // --------------------------------------------------

  const cargarCursos = useCallback(async () => {

    try {

      setCargando(true);
      setError('');

      const respuesta: any = await obtenerCursos();

      if (!Array.isArray(respuesta.datos)) {
        throw new Error('El servidor no devolvió una lista de cursos válida.');
      }

      const cursosNormalizados: Curso[] = respuesta.datos.map(
        (curso: any, index: number) => ({

          id: String(curso.id ?? index + 1),

          titulo: curso.nombre || 'Curso sin título',

          proveedor: curso.proveedor || 'Proveedor no disponible',

          descripcion: curso.descripcion || 'Sin descripción disponible.',

          categoria: obtenerCategoria(curso.categoria || ''),

          nivel: curso.nivel || 'No especificado',

          duracion: curso.duracion || 'A tu ritmo',

          precio: curso.precio || 'Consultar precio',

          enlace: curso.enlace || curso.recurso || '',

          icono: obtenerIcono(curso.icono || ''),

        })
      );

      setCursos(cursosNormalizados);

    } catch (error: any) {

      console.log('ERROR AL CARGAR CAPACITACIONES:', error);

      setError(
        error?.message || 'No fue posible cargar las capacitaciones.'
      );

    } finally {

      setCargando(false);

    }

  }, []);

  // CARGAR AL ENTRAR A LA PANTALLA
  useEffect(() => {

    cargarCursos();

  }, [cargarCursos]);

  // --------------------------------------------------
  // SELECCIONAR CATEGORÍA
  // --------------------------------------------------

  const seleccionarCategoria = useCallback((valor: string) => {
    setCategoria(valor);
  }, []);

  // --------------------------------------------------
  // FILTRAR CURSOS
  // --------------------------------------------------

  const cursosFiltrados = useMemo(() => {

    const termino = busqueda.trim().toLowerCase();

    return cursos.filter(curso => {

      const coincideCategoria =
        categoria === 'Todos' ||
        curso.categoria === categoria;

      const coincideBusqueda =
        !termino ||
        `${curso.titulo} ${curso.proveedor} ${curso.descripcion} ${curso.categoria}`
          .toLowerCase()
          .includes(termino);

      return coincideCategoria && coincideBusqueda;

    });

  }, [cursos, busqueda, categoria]);

  // --------------------------------------------------
  // ACCEDER A UN CURSO
  // --------------------------------------------------

  const accederCurso = useCallback(async (curso: Curso) => {

    try {

      if (
        !curso.enlace ||
        !curso.enlace.startsWith('https://')
      ) {
        Alert.alert(
          'Enlace no disponible',
          'Este curso todavía no tiene un enlace válido.'
        );

        return;
      }

      await Linking.openURL(curso.enlace);

    } catch (error) {

      console.log('ERROR AL ABRIR CURSO:', error);

      Alert.alert(
        'No se pudo abrir el curso',
        'Intenta nuevamente más tarde.'
      );

    }

  }, []);

  // --------------------------------------------------
  // BUSCAR
  // --------------------------------------------------

  const buscar = useCallback(() => {
    Keyboard.dismiss();
  }, []);

  // --------------------------------------------------
  // ENCABEZADO Y BUSCADOR
  // --------------------------------------------------

  const encabezadoLista = (

    <View>

      {/* TARJETA PRINCIPAL */}
      <View
        style={[
          styles.heroCard,
          {
            backgroundColor: colores.tarjeta,
            borderColor: colores.borde,
          },
        ]}
      >

        <View style={styles.heroIcon}>
          <Ionicons
            name="school-outline"
            size={42}
            color={colores.morado}
          />
        </View>

        <Text
          style={[
            styles.heroTitle,
            {
              color: colores.texto,
              fontSize: 23 * escala,
            },
          ]}
        >
          Impulsa tu futuro profesional
        </Text>

        <Text
          style={[
            styles.heroDescription,
            {
              color: colores.secundario,
              fontSize: 14 * escala,
            },
          ]}
        >
          Descubre cursos gratuitos, desarrolla nuevas habilidades y mejora tus oportunidades laborales.
        </Text>

        {/* BUSCADOR */}
        <View
          style={[
            styles.searchContainer,
            {
              backgroundColor: colores.campo,
              borderColor: colores.borde,
            },
          ]}
        >

          <Ionicons
            name="search-outline"
            size={22}
            color={colores.icono}
          />

          <TextInput
            style={[
              styles.searchInput,
              {
                color: colores.texto,
                fontSize: 14 * escala,
              },
            ]}
            placeholder="¿Qué te gustaría aprender?"
            placeholderTextColor={colores.secundario}
            value={busqueda}
            onChangeText={setBusqueda}
            returnKeyType="search"
            onSubmitEditing={buscar}
            accessibilityLabel="Buscar cursos"
          />

        </View>

        <Pressable
          style={[
            styles.searchButton,
            { backgroundColor: colores.morado },
          ]}
          onPress={buscar}
          accessibilityRole="button"
        >

          <Ionicons
            name="search-outline"
            size={19}
            color={colores.seleccionado}
          />

          <Text
            style={[
              styles.searchButtonText,
              {
                color: colores.seleccionado,
                fontSize: 15 * escala,
              },
            ]}
          >
            Buscar cursos
          </Text>

        </Pressable>

      </View>

      {/* EXPLORAR */}
      <View style={styles.exploreHeader}>

        <Text
          style={[
            styles.sectionTitle,
            {
              color: colores.texto,
              fontSize: 19 * escala,
            },
          ]}
        >
          Explora las capacitaciones
        </Text>

        <Text
          style={[
            styles.sectionDescription,
            {
              color: colores.secundario,
              fontSize: 13 * escala,
            },
          ]}
        >
          Encuentra cursos de acuerdo con tus intereses.
        </Text>

      </View>

      {/* CATEGORÍAS */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryList}
      >

        {CATEGORIAS.map(item => (

          <CategoryButton
            key={item}
            nombre={item}
            seleccionada={categoria === item}
            colores={colores}
            escala={escala}
            onPress={seleccionarCategoria}
          />

        ))}

      </ScrollView>

      {/* CONTADOR */}
      <Text
        style={[
          styles.resultCount,
          {
            color: colores.secundario,
            fontSize: 13 * escala,
          },
        ]}
      >
        {cargando
          ? 'Cargando capacitaciones...'
          : cursosFiltrados.length === 1
            ? '1 capacitación disponible'
            : `${cursosFiltrados.length} capacitaciones disponibles`}
      </Text>

    </View>
  );

  // --------------------------------------------------
  // SIN RESULTADOS
  // --------------------------------------------------

  const contenidoVacio = (

    <View style={styles.emptyContainer}>

      <Ionicons
        name="search-outline"
        size={45}
        color={colores.secundario}
      />

      <Text
        style={[
          styles.emptyTitle,
          {
            color: colores.texto,
            fontSize: 17 * escala,
          },
        ]}
      >
        No encontramos cursos
      </Text>

      <Text
        style={[
          styles.emptyDescription,
          {
            color: colores.secundario,
            fontSize: 13 * escala,
          },
        ]}
      >
        Prueba con otra búsqueda o selecciona una categoría diferente.
      </Text>

    </View>
  );

  // --------------------------------------------------
  // CARGANDO
  // --------------------------------------------------

  const contenidoCargando = (

    <View style={styles.emptyContainer}>

      <ActivityIndicator
        size="large"
        color={colores.morado}
      />

      <Text
        style={[
          styles.emptyDescription,
          {
            color: colores.secundario,
            fontSize: 14 * escala,
          },
        ]}
      >
        Cargando capacitaciones...
      </Text>

    </View>
  );

  // --------------------------------------------------
  // ERROR
  // --------------------------------------------------

  const contenidoError = (

    <View style={styles.emptyContainer}>

      <Ionicons
        name="cloud-offline-outline"
        size={45}
        color={colores.secundario}
      />

      <Text
        style={[
          styles.emptyTitle,
          {
            color: colores.texto,
            fontSize: 17 * escala,
          },
        ]}
      >
        No pudimos cargar los cursos
      </Text>

      <Text
        style={[
          styles.emptyDescription,
          {
            color: colores.secundario,
            fontSize: 13 * escala,
          },
        ]}
      >
        {error}
      </Text>

      <Pressable
        style={[
          styles.retryButton,
          { backgroundColor: colores.morado },
        ]}
        onPress={cargarCursos}
        accessibilityRole="button"
      >
        <Text
          style={{
            color: colores.seleccionado,
            fontWeight: '800',
            fontSize: 14 * escala,
          }}
        >
          Reintentar
        </Text>
      </Pressable>

    </View>
  );

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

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

          {/* LOGO */}
          <View style={styles.logoContainer}>

            <View style={styles.logoMark}>

              <View
                style={[
                  styles.logoHead,
                  { backgroundColor: colores.texto },
                ]}
              />

              <View
                style={[
                  styles.logoHead,
                  styles.logoHeadRight,
                  { backgroundColor: colores.texto },
                ]}
              />

              <View
                style={[
                  styles.logoBody,
                  { borderColor: colores.texto },
                ]}
              />

            </View>

            <Text
              style={[
                styles.logoText,
                { color: colores.texto },
              ]}
            >
              IncluJobs
            </Text>

          </View>

          {/* ACCESIBILIDAD */}
          <View style={styles.headerActions}>
            <Accesibilidad variant="login" />
          </View>

        </View>

        {/* LISTA DE CURSOS */}
        <FlatList
          data={cursosFiltrados}
          keyExtractor={item => item.id}

          renderItem={({ item }) => (

            <CourseCard
              curso={item}
              colores={colores}
              escala={escala}
              onAccess={accederCurso}
            />

          )}

          ListHeaderComponent={encabezadoLista}

          ListEmptyComponent={
            cargando
              ? contenidoCargando
              : error
                ? contenidoError
                : contenidoVacio
          }

          contentContainerStyle={[
            styles.listContent,
            {
              paddingBottom: 25,
            },
          ]}

          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"

          initialNumToRender={3}
          maxToRenderPerBatch={3}
          windowSize={5}
        />

        {/* NAVEGACIÓN INFERIOR */}
        <NavegacionInferior
          activa="Capacitacion"
          colores={colores}
          escala={escala}
        />

      </View>

    </SafeAreaView>

  );
}

// --------------------------------------------------
// ESTILOS
// --------------------------------------------------

const styles = StyleSheet.create({

  safeArea: {
    flex: 1,
  },

  container: {
    flex: 1,
  },

  // ENCABEZADO
  header: {
    paddingHorizontal: 18,
    paddingTop: 30,
    paddingBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    transform: [{ translateY: 12 }],
  },

  logoMark: {
    width: 38,
    height: 35,
    position: 'relative',
    marginRight: 8,
  },

  logoHead: {
    position: 'absolute',
    width: 11,
    height: 11,
    borderRadius: 6,
    left: 3,
    top: 1,
  },

  logoHeadRight: {
    left: undefined,
    right: 3,
  },

  logoBody: {
    position: 'absolute',
    width: 34,
    height: 20,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderWidth: 7,
    borderBottomWidth: 0,
    bottom: 2,
    left: 2,
  },

  logoText: {
    fontSize: 21,
    fontWeight: '800',
  },

  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    transform: [{ translateY: 2 }],
  },

  // LISTA
  listContent: {
    paddingHorizontal: 18,
    paddingTop: 10,
  },

  // TARJETA PRINCIPAL
  heroCard: {
    borderRadius: 23,
    borderWidth: 1,
    padding: 19,
    alignItems: 'center',
    marginBottom: 24,
  },

  heroIcon: {
    width: 65,
    height: 65,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },

  heroTitle: {
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },

  heroDescription: {
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 18,
  },

  // BUSCADOR
  searchContainer: {
    height: 52,
    width: '100%',
    borderRadius: 15,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    gap: 9,
  },

  searchInput: {
    flex: 1,
    height: '100%',
  },

  searchButton: {
    width: '100%',
    minHeight: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },

  searchButtonText: {
    fontWeight: '800',
  },

  // CATEGORÍAS
  exploreHeader: {
    marginBottom: 13,
  },

  sectionTitle: {
    fontWeight: '800',
    marginBottom: 4,
  },

  sectionDescription: {
    lineHeight: 20,
  },

  categoryList: {
    paddingBottom: 13,
    gap: 8,
  },

  categoryButton: {
    minHeight: 42,
    paddingHorizontal: 15,
    borderRadius: 22,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  resultCount: {
    marginBottom: 12,
    fontWeight: '600',
  },

  // TARJETAS DE CURSOS
  courseCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#394665',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
  },

  courseImage: {
    height: 120,
    borderRadius: 15,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 13,
  },

  courseTitle: {
    fontWeight: '800',
    marginBottom: 4,
  },

  provider: {
    fontWeight: '600',
    marginBottom: 8,
  },

  courseDescription: {
    lineHeight: 19,
    marginBottom: 12,
  },

  courseMetadata: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
    marginBottom: 10,
  },

  metadataItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  metadataText: {
    fontWeight: '500',
  },

  freeText: {
    fontWeight: '800',
    marginBottom: 11,
  },

  accessButton: {
    minHeight: 44,
    borderWidth: 1,
    borderRadius: 13,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },

  accessButtonText: {
    fontWeight: '800',
  },

  // SIN RESULTADOS
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 45,
    paddingHorizontal: 20,
  },

  emptyTitle: {
    fontWeight: '800',
    marginTop: 12,
    textAlign: 'center',
  },

  emptyDescription: {
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 6,
  },

  // REINTENTAR
  retryButton: {
    minHeight: 45,
    paddingHorizontal: 25,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18,
  },

});
