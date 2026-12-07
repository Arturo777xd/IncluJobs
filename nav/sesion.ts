
import * as Keychain from 'react-native-keychain';

const SERVICE = 'com.inclujobs.session';

export async function guardarToken(token: string) {
  await Keychain.setGenericPassword(
    'inclujobs',
    token,
    { service: SERVICE }
  );
}

export async function obtenerToken(): Promise<string | null> {
  const credenciales = await Keychain.getGenericPassword({
    service: SERVICE,
  });

  if (!credenciales) {
    return null;
  }

  return credenciales.password;
}

export async function eliminarToken() {
  await Keychain.resetGenericPassword({
    service: SERVICE,
  });
}
