import { Redirect, useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Checkbox, Question, TextField } from '@/shared/ui/form';
import { Form, useForm } from '@/shared/ui/keyboard-form';
import { FieldError } from '@/shared/ui/notices';
import { PillChecks } from '@/shared/ui/pills';
import { ScreenHead } from '@/shared/ui/screen-head';
import { ScreenNav } from '@/shared/ui/screen-nav';
import { fonts, makeStyles, radii, sizes, space } from '@/shared/ui/theme';
import { useFeedback } from './use-feedback';

// «Ayúdanos a mejorar la app», the prototype's Feedback screen.
export function FeedbackScreen() {
  const styles = useStyles();
  const vm = useFeedback();
  const form = useForm();
  const router = useRouter();
  if (!vm.on) return <Redirect href="/home" />;
  return (
    <SafeAreaView style={styles.safe}>
      <ScreenNav onBack={() => (router.canGoBack() ? router.back() : router.replace('/community'))} />
      <Form form={form} contentContainerStyle={styles.content}>
        <ScreenHead kicker="Tu opinión" title="Cuéntale a UPA qué falta." text="Tus respuestas van directo al equipo de UPA." />
        <Question>¿Qué funcionó y qué falta?</Question>
        <PillChecks label="Qué funcionó y qué falta" options={vm.chips.options} value={vm.chips.value} onChange={vm.chips.set} />
        <TextField label="En tus palabras" optional kind="note" multiline value={vm.text} onChangeText={vm.setText} />
        <Checkbox label={vm.share.label} checked={vm.share.on} onChange={vm.share.set} />
        <Button size="sheet" title="Enviar opinión" disabled={!vm.canSend} onPress={() => void vm.send()} />
        {vm.answer &&
          (vm.answer.ok ? (
            <View accessibilityLiveRegion="polite" style={styles.thanks}>
              <Text style={styles.thanksText}>{vm.answer.text}</Text>
            </View>
          ) : (
            <FieldError>{vm.answer.text}</FieldError>
          ))}
      </Form>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { padding: sizes.screenPadding, paddingTop: 4, gap: space.aboveField },
  thanks: { borderRadius: radii.control, backgroundColor: colors.successSoft, paddingHorizontal: 14, paddingVertical: 12 },
  thanksText: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 20, color: colors.successInk },
}));
