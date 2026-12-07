
import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Alert,
} from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { registrarCandidato } from '../nav/api';

type ColoresRegistro = {
  tarjeta: string;
  campo: string;
  texto: string;
  textoSecundario: string;
  borde: string;
  icono: string;
  morado: string;
};

type Props = {
  colores: ColoresRegistro;
  texto: (tamaño: number) => { fontSize: number };
};

export default function RegistroCandidato({ colores, texto }: Props) {
  const [verPassword, setVerPassword] = React.useState(false);
  const [verConfirmarPassword, setVerConfirmarPassword] = React.useState(false);
  const [enviando, setEnviando] = React.useState(false);
  // Datos del candidato
  const [nombre, setNombre] = React.useState('');
  const [apellidos, setApellidos] = React.useState('');
  const [correo, setCorreo] = React.useState('');
  const [telefono, setTelefono] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmarPassword, setConfirmarPassword] = React.useState('');

  const [errores, setErrores] = React.useState({
  nombre: false,
  apellidos: false,
  correo: false,
  telefono: false,
  password: false,
  confirmarPassword: false,
});

  const validarFormulario = async () => {
  const nuevosErrores = {
    nombre: !nombre.trim(),
    apellidos: !apellidos.trim(),
    correo: !correo.trim(),
    telefono: !telefono.trim(),
    password: !password,
    confirmarPassword: !confirmarPassword,
  };

  setErrores(nuevosErrores);

  if (Object.values(nuevosErrores).some(Boolean)) {
    Alert.alert(
      'Campos incompletos',
      'Por favor, revisa los campos marcados en rojo.'
    );
    return;
  }

  const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!formatoCorreo.test(correo.trim())) {
    Alert.alert(
      'Correo inválido',
      'Escribe una dirección de correo electrónico válida.'
    );
    return;
  }

  const numero = telefono.replace(/\D/g, '');

  if (numero.length < 7 || numero.length > 15) {
    Alert.alert(
      'Teléfono inválido',
      'Revisa el número de teléfono que ingresaste.'
    );
    return;
  }

  if (password !== confirmarPassword) {
    Alert.alert(
      'Las contraseñas no coinciden',
      'Verifica que ambas contraseñas sean iguales.'
    );
    return;
  }

  try {
    setEnviando(true);

    await registrarCandidato(
      nombre,
      apellidos,
      correo,
      telefono,
      password
    );

    Alert.alert(
      '¡Cuenta creada!',
      'Tu registro se realizó correctamente. Ya puedes iniciar sesión.'
    );

    setNombre('');
    setApellidos('');
    setCorreo('');
    setTelefono('');
    setPassword('');
    setConfirmarPassword('');
    setErrores({
      nombre: false,
      apellidos: false,
      correo: false,
      telefono: false,
      password: false,
      confirmarPassword: false,
    });

  } catch (error: unknown) {
    Alert.alert(
      'No se pudo crear la cuenta',
      error instanceof Error
        ? error.message
        : 'Ocurrió un problema al conectar con el servidor.'
    );
  } finally {
    setEnviando(false);
  }
};

  return (
    <View style={[styles.container, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>
     <Text style={[styles.titulo, texto(20), { color: colores.texto }]}> Datos personales </Text> 

      {/* Nombre(s) */}
<Text style={[styles.label, texto(15), { color: colores.texto }]}>
  Nombre(s)
</Text>

<View
  style={[
    styles.inputContainer,
    {
      backgroundColor: colores.campo,
      borderColor: errores.nombre ? '#D32F2F' : colores.borde,
    },
  ]}
>
  <Ionicons
    name="person-outline"
    size={20}
    color={errores.nombre ? '#D32F2F' : colores.icono}
    style={{ marginRight: 10 }}
  />

  <TextInput
    style={[
      styles.inputWithIcon,
      texto(15),
      { color: colores.texto },
    ]}
    placeholder="Escribe tu nombre"
    placeholderTextColor={colores.textoSecundario}
    value={nombre}
    onChangeText={(valor) => {
      setNombre(valor);

      if (errores.nombre) {
        setErrores(actual => ({
          ...actual,
          nombre: !valor.trim(),
        }));
      }
    }}
  />
</View>

{/* Apellido(s) */}
<Text style={[styles.label, texto(15), { color: colores.texto }]}>
  Apellido(s)
</Text>

<View
  style={[
    styles.inputContainer,
    {
      backgroundColor: colores.campo,
      borderColor: errores.apellidos ? '#D32F2F' : colores.borde,
    },
  ]}
>
  <Ionicons
    name="person-outline"
    size={20}
    color={errores.apellidos ? '#D32F2F' : colores.icono}
    style={{ marginRight: 10 }}
  />

  <TextInput
    style={[
      styles.inputWithIcon,
      texto(15),
      { color: colores.texto },
    ]}
    placeholder="Escribe tus apellidos"
    placeholderTextColor={colores.textoSecundario}
    value={apellidos}
    onChangeText={(valor) => {
      setApellidos(valor);

      if (errores.apellidos) {
        setErrores(actual => ({
          ...actual,
          apellidos: !valor.trim(),
        }));
      }
    }}
  />
</View>

    {/* Correo electrónico */}
<Text style={[styles.label, texto(15), { color: colores.texto }]}>
  Correo electrónico
</Text>

<View
  style={[
    styles.inputContainer,
    {
      backgroundColor: colores.campo,
      borderColor: errores.correo ? '#D32F2F' : colores.borde,
    },
  ]}
>
  <Ionicons
    name="mail-outline"
    size={20}
    color={errores.correo ? '#D32F2F' : colores.icono}
    style={{ marginRight: 10 }}
  />

  <TextInput
    style={[
      styles.inputWithIcon,
      texto(15),
      { color: colores.texto },
    ]}
    placeholder="Tu correo electrónico"
    placeholderTextColor={colores.textoSecundario}
    keyboardType="email-address"
    autoCapitalize="none"
    autoCorrect={false}
    value={correo}
    onChangeText={(valor) => {
      setCorreo(valor);

      if (errores.correo) {
        setErrores(actual => ({
          ...actual,
          correo: !valor.trim(),
        }));
      }
    }}
  />
</View>

{/* Número de teléfono */}
<Text style={[styles.label, texto(15), { color: colores.texto }]}>
  Número de teléfono
</Text>

<View
  style={[
    styles.inputContainer,
    {
      backgroundColor: colores.campo,
      borderColor: errores.telefono ? '#D32F2F' : colores.borde,
    },
  ]}
>
  <Ionicons
    name="call-outline"
    size={20}
    color={errores.telefono ? '#D32F2F' : colores.icono}
    style={{ marginRight: 10 }}
  />

  <TextInput
    style={[
      styles.inputWithIcon,
      texto(15),
      { color: colores.texto },
    ]}
    placeholder="Tu número de teléfono"
    placeholderTextColor={colores.textoSecundario}
    keyboardType="phone-pad"
    value={telefono}
    onChangeText={(valor) => {
      setTelefono(valor);

      if (errores.telefono) {
        setErrores(actual => ({
          ...actual,
          telefono: !valor.trim(),
        }));
      }
    }}
  />
</View>



     {/* Contraseña */}
<Text style={[styles.label, texto(15), { color: colores.texto }]}>
  Contraseña
</Text>

<View
  style={[
    styles.inputContainer,
    {
      backgroundColor: colores.campo,
      borderColor: errores.password ? '#D32F2F' : colores.borde,
    },
  ]}
>
  <Ionicons
    name="lock-closed-outline"
    size={20}
    color={errores.password ? '#D32F2F' : colores.icono}
    style={{ marginRight: 10 }}
  />

  <TextInput
    style={[
      styles.inputWithIcon,
      texto(15),
      { color: colores.texto },
    ]}
    placeholder="Crea una contraseña"
    placeholderTextColor={colores.textoSecundario}
    secureTextEntry={!verPassword}
    autoCapitalize="none"
    value={password}
    onChangeText={(valor) => {
      setPassword(valor);

      if (errores.password) {
        setErrores(actual => ({
          ...actual,
          password: !valor,
        }));
      }
    }}
  />

  <Pressable
    onPress={() => setVerPassword(!verPassword)}
    accessibilityRole="button"
    accessibilityLabel={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
  >
    <Ionicons
      name={verPassword ? 'eye-outline' : 'eye-off-outline'}
      size={22}
      color={colores.icono}
    />
  </Pressable>
</View>

{/* Confirmar contraseña */}
<Text style={[styles.label, texto(15), { color: colores.texto }]}>
  Confirmar contraseña
</Text>

<View
  style={[
    styles.inputContainer,
    {
      backgroundColor: colores.campo,
      borderColor: errores.confirmarPassword ? '#D32F2F' : colores.borde,
    },
  ]}
>
  <Ionicons
    name="lock-closed-outline"
    size={20}
    color={errores.confirmarPassword ? '#D32F2F' : colores.icono}
    style={{ marginRight: 10 }}
  />

  <TextInput
    style={[
      styles.inputWithIcon,
      texto(15),
      { color: colores.texto },
    ]}
    placeholder="Repite tu contraseña"
    placeholderTextColor={colores.textoSecundario}
    secureTextEntry={!verConfirmarPassword}
    autoCapitalize="none"
    value={confirmarPassword}
    onChangeText={(valor) => {
      setConfirmarPassword(valor);

      if (errores.confirmarPassword) {
        setErrores(actual => ({
          ...actual,
          confirmarPassword: !valor,
        }));
      }
    }}
  />

  <Pressable
    onPress={() => setVerConfirmarPassword(!verConfirmarPassword)}
    accessibilityRole="button"
    accessibilityLabel={verConfirmarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
  >
    <Ionicons
      name={verConfirmarPassword ? 'eye-outline' : 'eye-off-outline'}
      size={22}
      color={colores.icono}
    />
  </Pressable>
</View>


     <Pressable
  style={[
    styles.createButton,
    { opacity: enviando ? 0.6 : 1 },
  ]}
  onPress={validarFormulario}
  disabled={enviando}
  accessibilityRole="button"
>
  <Text style={[styles.createButtonText, texto(16)]}>
    {enviando ? 'Creando cuenta...' : 'Crear cuenta'}
  </Text>
</Pressable> 
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
  width: '100%',
  padding: 20,
  borderRadius: 20,
  borderWidth: 1,
  marginBottom: 20,
},

  titulo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 20,
  },

  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 8,
  },

  input: {
    height: 52,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 15,
    marginBottom: 18,
    color: '#1E293B',
  },
  inputContainer: {
  height: 52,
  flexDirection: 'row',
  alignItems: 'center',
  borderWidth: 1,
  borderRadius: 12,
  paddingHorizontal: 15,
  marginBottom: 18,
},

inputWithIcon: {
  flex: 1,
  height: '100%',
  paddingVertical: 0,
},

createButton: {
  height: 52,
  backgroundColor: '#405078',
  borderRadius: 12,
  justifyContent: 'center',
  alignItems: 'center',
  marginTop: 8,
  marginBottom: 15,
},

createButtonText: {
  color: '#FFFFFF',
  fontWeight: 'bold',
},

});
