import { FontAwesome6, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Aparece, BotonDegradado, Campo, CuentasDemo, Hoja, ImagenAncha, useDialogos, type CuentaDemo } from '../src/components/ui';
import { REDES } from '../src/config/redes';
import { DEMO, sembrarCuentasDemo, sesionDe, verificar } from '../src/db/cuentas';
import { validarCredenciales, type ErroresCuenta } from '../src/lib/cuenta';
import { esperaRestante, guardarIntentos, intentosDe, intentosRestantes, registrarFallo, SIN_FALLOS, textoEspera } from '../src/lib/intentos';
import { cargarPreferencias } from '../src/lib/preferencias';
import { abrirSesion, recordarCuenta } from '../src/lib/sesion';
import { cabeceras, marca } from '../src/ui/imagenes';
import { colores, espacios } from '../src/ui/tokens';
import { EscalaTexto, Text } from '../src/components/ui/Texto';
import { useTema } from '../src/ui/tema';

/** Cuentas sembradas en la base local para probar cada rol (docs/CREDENCIALES.md). */
const CUENTAS_DEMO: CuentaDemo[] = [
  { etiqueta: 'Encargada', detalle: 'Barbería con datos', icono: 'storefront', usuario: DEMO.encargada.usuario, clave: DEMO.encargada.clave },
  { etiqueta: 'Barbero', detalle: 'Su agenda', icono: 'cut', usuario: DEMO.profesional.usuario, clave: DEMO.profesional.clave },
  { etiqueta: 'Cliente', detalle: 'Mis turnos', icono: 'person', usuario: DEMO.cliente.usuario, clave: DEMO.cliente.clave },
  { etiqueta: 'Nuevo', detalle: 'Negocio vacío', icono: 'sparkles', usuario: DEMO.nuevo.usuario, clave: DEMO.nuevo.clave },
];

const VENTAJAS: { icono: keyof typeof Ionicons.glyphMap; texto: string }[] = [
  { icono: 'cloud-offline-outline', texto: 'Sin internet' },
  { icono: 'logo-whatsapp', texto: 'Recordatorios' },
  { icono: 'cash-outline', texto: 'Caja del día' },
];

export default function Login() {
  const { c } = useTema();
  const router = useRouter();
  const dialogos = useDialogos();
  const { top, bottom } = useSafeAreaInsets();
  // En celular el letrero de la ilustración queda cerca: la marca se achica un poco para no taparlo.
  const compacto = useWindowDimensions().width < 600;
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [recordar, setRecordar] = useState(true);
  const [errores, setErrores] = useState<ErroresCuenta>({});
  const [entrando, setEntrando] = useState(false);

  // La primera vez que se abre la app se muestra la bienvenida guiada.
  useEffect(() => {
    cargarPreferencias()
      .then((p) => {
        if (!p.bienvenidaVista) router.replace('/bienvenida');
      })
      .catch(() => undefined);
  }, [router]);

  useEffect(() => {
    if (__DEV__) sembrarCuentasDemo().catch((e) => console.warn('No se sembraron las cuentas de prueba', e));
  }, []);

  async function entrar() {
    const e = validarCredenciales(usuario, clave);
    setErrores(e);
    if (e.usuario || e.clave) return;
    setEntrando(true);
    try {
      if (__DEV__) await sembrarCuentasDemo();
      const previos = await intentosDe(usuario);
      const espera = esperaRestante(previos, Date.now());
      if (espera > 0) {
        setEntrando(false);
        await dialogos.avisar({ titulo: 'Demasiados intentos', mensaje: `Por seguridad, espera ${textoEspera(espera)} antes de volver a intentar con este usuario.`, tipo: 'aviso' });
        return;
      }
      const cuenta = await verificar(usuario, clave);
      if (!cuenta) {
        const ahora = registrarFallo(previos, Date.now());
        await guardarIntentos(usuario, ahora);
        setEntrando(false);
        const bloqueado = esperaRestante(ahora, Date.now()) > 0;
        await dialogos.avisar({
          titulo: bloqueado ? 'Demasiados intentos' : 'No pudimos entrar',
          mensaje: bloqueado
            ? `Usuario o contraseña incorrectos. Por seguridad, espera ${textoEspera(esperaRestante(ahora, Date.now()))} antes de volver a intentar.`
            : `Usuario o contraseña incorrectos. Te quedan ${intentosRestantes(ahora)} intentos.`,
          tipo: 'error',
        });
        return;
      }
      await guardarIntentos(usuario, SIN_FALLOS);
      await recordarCuenta(recordar ? cuenta.id : null);
      abrirSesion(await sesionDe(cuenta));
      router.replace('/');
    } catch (err) {
      console.error(err);
      setEntrando(false);
      await dialogos.avisar({ titulo: 'Algo salió mal', mensaje: 'No se pudo abrir la base local. Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setEntrando(false);
    }
  }

  function abrirRed(red: (typeof REDES)[number]) {
    if (!red.url) return dialogos.avisar({ titulo: red.etiqueta, mensaje: 'Muy pronto vas a encontrarnos aquí.', icono: 'megaphone-outline' });
    Linking.openURL(red.url);
  }

  return (
    <View className="flex-1 bg-white dark:bg-noche-superficie">
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View>
            <ImagenAncha source={cabeceras.login} proporcion={cabeceras.proporcionLogin} accessibilityIgnoresInvertColors />
            <View
              className="absolute left-[20px]" style={{ top: top + espacios.xl, maxWidth: compacto ? 150 : 300 }}
              accessible
              accessibilityRole="header"
              accessibilityLabel="TurnoYa. Tu agenda llena y sin choques"
            >
              {/* La marca va sobre la ilustración con ancho fijo: no se agranda con «Tamaño del texto» para no taparla. */}
              <EscalaTexto.Provider value={1}>
                <View className={`flex-row items-center ${compacto ? 'gap-[8px]' : 'gap-[10px]'}`}>
                  <Image source={marca.icono} style={[estilos.logo, compacto && estilos.logoCompacto]} />
                  <Text className={`${compacto ? 'text-[20px]' : 'text-[25px]'} font-black text-profundo dark:text-noche-marca -tracking-[0.5px]`}>
                    Vet<Text style={{ color: colores.primario }}>Carnet</Text>
                  </Text>
                </View>
                <Text className={`mt-[6px] ${compacto ? 'text-[13px] leading-[17px]' : 'text-[14px] leading-[19px]'} font-bold text-tinta dark:text-noche-tinta`}>Tu agenda llena y sin choques</Text>
              </EscalaTexto.Provider>
            </View>
          </View>

          <Aparece indice={1} className="-mt-[72px] mx-[16px]">
            <Hoja relleno={espacios.xxl} style={{ gap: espacios.l }}>
              <View>
                <View className="flex-row items-center">
                  <View className="w-[4px] h-[24px] rounded-[2px] bg-acento mr-[10px]" />
                  <Text className="text-[24px] font-black text-tinta dark:text-noche-tinta" accessibilityRole="header">
                    Iniciar sesión
                  </Text>
                </View>
                <Text className="mt-[4px] text-[14px] text-gris dark:text-noche-gris">Entra a tu negocio o a tus turnos</Text>
              </View>

              <Campo
                etiqueta="Usuario"
                icono="person-outline"
                placeholder="Tu usuario"
                value={usuario}
                onChangeText={setUsuario}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                returnKeyType="next"
                error={errores.usuario}
              />
              <Campo
                etiqueta="Contraseña"
                icono="lock-closed-outline"
                placeholder="Tu contraseña"
                value={clave}
                onChangeText={setClave}
                secreto
                autoComplete="password"
                returnKeyType="go"
                onSubmitEditing={entrar}
                error={errores.clave}
              />

              <View className="flex-row items-center justify-between flex-wrap gap-[8px]">
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: recordar }}
                  onPress={() => setRecordar((v) => !v)}
                  className="flex-row items-center gap-[6px]"
                  hitSlop={6}
                >
                  <Ionicons name={recordar ? 'checkbox' : 'square-outline'} size={22} color={colores.secundario} />
                  <Text className="text-[14px] text-tinta dark:text-noche-tinta">Recordarme</Text>
                </Pressable>
                <Pressable accessibilityRole="link" onPress={() => router.push('/recuperar')} hitSlop={6}>
                  <Text className="text-[14px] font-extrabold text-oscuro dark:text-noche-marca">¿Olvidaste tu contraseña?</Text>
                </Pressable>
              </View>

              <CuentasDemo
                cuentas={CUENTAS_DEMO}
                elegida={usuario.trim().toLowerCase()}
                onElegir={(c) => {
                  setUsuario(c.usuario);
                  setClave(c.clave);
                  setErrores({});
                }}
              />

              <BotonDegradado texto="Iniciar sesión" icono="log-in-outline" onPress={entrar} cargando={entrando} />

              <View className="flex-row flex-wrap justify-center gap-[8px]">
                {VENTAJAS.map((v) => (
                  <View key={v.texto} className="flex-row items-center gap-[5px] px-[10px] py-[6px] rounded-pildora bg-rosa-suave dark:bg-noche-suave border border-borde-rosa dark:border-noche-borde">
                    <Ionicons name={v.icono} size={15} color={c.marca} />
                    <Text className="text-[12px] font-bold text-profundo dark:text-noche-marca">{v.texto}</Text>
                  </View>
                ))}
              </View>
            </Hoja>
          </Aparece>

          <View className="flex-row justify-center items-center mt-[20px] gap-[6px] flex-wrap">
            <Text className="text-[14px] text-gris dark:text-noche-gris">¿Tienes una barbería, peluquería o consultorio?</Text>
            <Pressable accessibilityRole="button" onPress={() => router.push('/registro')} hitSlop={6}>
              <Text className="text-[14px] font-extrabold text-oscuro dark:text-noche-marca">Crea tu negocio gratis</Text>
            </Pressable>
          </View>
          <View style={{ flex: 1 }} />
          <View className="mt-[16px]">
            <ImagenAncha source={cabeceras.pieLogin} proporcion={cabeceras.proporcionPie} accessibilityIgnoresInvertColors />
            {/* Continúa el degradado del pie para que el lema y las redes queden sobre el fondo oscuro. */}
            <LinearGradient colors={['#5B0E30', '#DB2777']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ height: 64 + bottom }} />
            <View className="absolute left-0 right-0 bottom-0 top-[64px] items-center justify-center gap-[6px]" style={{ paddingBottom: bottom }}>
              <Text className="text-white text-[15px] font-extrabold tracking-[0.2px]">Ningún horario se queda vacío</Text>
              <Text className="text-[rgba(255,255,255,0.85)] text-[12.5px]">Síguenos en redes</Text>
              <View className="flex-row gap-[10px]">
                {REDES.map((r) => (
                  <Pressable key={r.id} onPress={() => abrirRed(r)} accessibilityRole="link" accessibilityLabel={r.etiqueta} className="w-[38px] h-[38px] rounded-[19px] bg-white dark:bg-noche-superficie items-center justify-center">
                    <FontAwesome6 name={r.icono} size={16} color={c.marca} />
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const estilos = StyleSheet.create({
  logo: { width: 46, height: 46, borderRadius: 13 },
  logoCompacto: { width: 36, height: 36, borderRadius: 10 },
});
