import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  addCheck,
  resolveZone,
  phaseLabel,
  HomeZone,
  CareAction,
  ZoneKind,
  zoneKindLabel,
  planZone,
  statusLabel,
  ActionPhase,
  toggleCheck,
  toggleAction,
} from "../domain/models";
import { HomeCareStore } from "./store";

type Screen =
  | { name: "home" }
  | { name: "zones" }
  | { name: "zoneForm" }
  | { name: "zone"; id: string }
  | { name: "actions" }
  | { name: "summary" };
const colors = {
  ink: "#17272E",
  blue: "#255E6B",
  aqua: "#16665F",
  pale: "#DDECE8",
  cream: "#F7F2E8",
  white: "#FFFFFF",
  amber: "#D78A34",
  coral: "#963D34",
  muted: "#526268",
  border: "#D6DFDC",
};
const zoneKinds: ZoneKind[] = [
  "kitchen",
  "bedroom",
  "living",
  "bathroom",
  "office",
  "exterior",
];
const phases: ActionPhase[] = ["inspect", "repair", "verify"];

export function HomeCareApp({
  store,
  endpoint,
}: {
  store: HomeCareStore;
  endpoint: string;
}) {
  const [, render] = useState(0);
  const [stack, setStack] = useState<Screen[]>([{ name: "home" }]);
  const screen = stack[stack.length - 1] ?? { name: "home" as const };
  useEffect(() => store.subscribe(() => render((v) => v + 1)), [store]);
  useEffect(() => {
    void store.refresh();
  }, [store]);
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (stack.length <= 1) return false;
      setStack((current) => current.slice(0, -1));
      return true;
    });
    return () => sub.remove();
  }, [stack.length]);
  const push = (next: Screen) => setStack((value) => [...value, next]);
  const back = () =>
    setStack((value) => (value.length > 1 ? value.slice(0, -1) : value));
  const home = () => setStack([{ name: "home" }]);
  return (
    <SafeAreaView style={styles.safe}>
      {screen.name !== "home" && store.loading && (
        <ActivityIndicator accessibilityLabel="Guardando" color={colors.blue} />
      )}
      {screen.name !== "home" && store.error && (
        <Text
          accessibilityRole="alert"
          accessibilityLiveRegion="assertive"
          style={[styles.error, { padding: 12 }]}
        >
          {store.error} Vuelve a intentarlo.
        </Text>
      )}
      {screen.name === "home" && (
        <Home store={store} endpoint={endpoint} push={push} />
      )}
      {screen.name === "zones" && (
        <Zones store={store} onBack={back} push={push} />
      )}
      {screen.name === "zoneForm" && (
        <ZoneForm
          onBack={back}
          onSave={async (value) => {
            if (await store.saveZone(value)) home();
          }}
        />
      )}
      {screen.name === "zone" && (
        <ZoneDetail
          store={store}
          id={screen.id}
          onBack={back}
          onDeleted={home}
        />
      )}
      {screen.name === "actions" && <Actions store={store} onBack={back} />}
      {screen.name === "summary" && <Summary store={store} onBack={back} />}
    </SafeAreaView>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  const { width } = useWindowDimensions();
  return (
    <View style={[styles.shell, { width: Math.min(width, 820) }]}>
      {children}
    </View>
  );
}
function Header({ title, onBack }: { title: string; onBack?: () => void }) {
  return (
    <View style={styles.header}>
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Volver"
          onPress={onBack}
          style={styles.back}
        >
          <Text style={styles.backText}>‹</Text>
        </Pressable>
      ) : (
        <View style={styles.space} />
      )}
      <Text style={styles.headerTitle}>{title}</Text>
      <View style={styles.space} />
    </View>
  );
}
function Button({
  label,
  onPress,
  secondary,
  danger,
  testID,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  danger?: boolean;
  testID?: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={onPress}
      style={[
        styles.button,
        secondary && styles.buttonSecondary,
        danger && styles.buttonDanger,
      ]}
    >
      <Text
        style={[styles.buttonText, secondary && styles.buttonSecondaryText]}
      >
        {label}
      </Text>
    </Pressable>
  );
}
function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
  error,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
  error?: string;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        multiline={multiline}
        style={[
          styles.input,
          multiline && styles.multiline,
          error && styles.inputError,
        ]}
      />
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
function Chip<T extends string>({
  value,
  selected,
  label,
  onPress,
}: {
  value: T;
  selected: boolean;
  label: string;
  onPress: (value: T) => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={() => onPress(value)}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}
function Empty({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyIcon}>⌂</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
      {action}
    </View>
  );
}

function Home({
  store,
  endpoint,
  push,
}: {
  store: HomeCareStore;
  endpoint: string;
  push: (screen: Screen) => void;
}) {
  const progress = store.progress();
  if (store.loading && store.zones.length === 0)
    return (
      <ActivityIndicator
        accessibilityLabel="Cargando mantenimiento del hogar"
        style={styles.loader}
        color={colors.aqua}
      />
    );
  if (store.error && store.zones.length === 0)
    return (
      <Empty
        title="MobileLab no está disponible"
        body={`${store.error}\n${endpoint}`}
        action={
          <Button label="Reintentar" onPress={() => void store.refresh()} />
        }
      />
    );
  return (
    <View style={styles.flex}>
      <Header title="Casa en Capas" />
      <Shell>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.hero}>
            <Text style={styles.eyebrow}>CUIDAR POR CAPAS</Text>
            <Text style={styles.heroTitle}>{progress.percent}% revisado</Text>
            <Text style={styles.heroBody}>
              {store.zones.length} zonas ·{" "}
              {store.actions.filter((action) => !action.completed).length}{" "}
              acciones pendientes
            </Text>
            <View
              accessibilityRole="progressbar"
              accessibilityValue={{ min: 0, max: 100, now: progress.percent }}
              style={styles.progress}
            >
              <View
                style={[styles.progressFill, { width: `${progress.percent}%` }]}
              />
            </View>
          </View>
          <Text style={styles.sectionTitle}>Tu centro de control</Text>
          <MenuCard
            icon="▦"
            title="Mapa de zonas"
            body="Ubica cada capa sin perder de vista ninguna superficie."
            onPress={() => push({ name: "zones" })}
          />
          <MenuCard
            icon="✓"
            title="Plan de cuidado"
            body="Ordena inspección, intervención y verificación."
            onPress={() => push({ name: "actions" })}
          />
          <MenuCard
            icon="↗"
            title="Resumen"
            body="Detecta pendientes, urgentes y zonas por resolver."
            onPress={() => push({ name: "summary" })}
          />
          <Button
            label="＋ Registrar una zona"
            onPress={() => push({ name: "zoneForm" })}
          />
          <Text style={styles.sandbox}>
            Demo sintética · MobileLab local · sin datos personales
          </Text>
        </ScrollView>
      </Shell>
    </View>
  );
}

function MenuCard({
  icon,
  title,
  body,
  onPress,
}: {
  icon: string;
  title: string;
  body: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${body}`}
      onPress={onPress}
      style={styles.menu}
    >
      <Text style={styles.menuIcon}>{icon}</Text>
      <View style={styles.menuBody}>
        <Text style={styles.menuTitle}>{title}</Text>
        <Text style={styles.menuText}>{body}</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

function Zones({
  store,
  onBack,
  push,
}: {
  store: HomeCareStore;
  onBack: () => void;
  push: (screen: Screen) => void;
}) {
  const [filter, setFilter] = useState<ZoneKind | "all">("all");
  const zones = [...store.zones]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .filter((zone) => filter === "all" || zone.zoneKind === filter);
  return (
    <View style={styles.flex}>
      <Header title="Zonas" onBack={onBack} />
      <Shell>
        <ScrollView contentContainerStyle={styles.content}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            <Chip
              value="all"
              selected={filter === "all"}
              label="Todas"
              onPress={setFilter}
            />
            {zoneKinds.map((zoneKind) => (
              <Chip
                key={zoneKind}
                value={zoneKind}
                selected={filter === zoneKind}
                label={zoneKindLabel(zoneKind)}
                onPress={setFilter}
              />
            ))}
          </ScrollView>
          {zones.length === 0 ? (
            <Empty
              title="Nada por aquí"
              body="Cambia el filtro o registra una zona en esta categoría."
              action={
                <Button
                  label="Registrar zona"
                  onPress={() => push({ name: "zoneForm" })}
                />
              }
            />
          ) : (
            zones.map((zone) => (
              <Pressable
                key={zone.id}
                accessibilityRole="button"
                accessibilityLabel={`Abrir ${zone.label}, ${statusLabel(zone.status)}`}
                onPress={() => push({ name: "zone", id: zone.id })}
                style={styles.card}
              >
                <View style={styles.cardTop}>
                  <Text style={styles.cardTitle}>{zone.label}</Text>
                  <Text style={styles.status}>{statusLabel(zone.status)}</Text>
                </View>
                <Text style={styles.zoneKind}>
                  {zoneKindLabel(zone.zoneKind)} →{" "}
                  {zone.destination || "Foco de cuidado por definir"}
                </Text>
                <Text style={styles.cardBody}>
                  {zone.checks.filter((item) => item.checked).length}/
                  {zone.checks.length} capas revisadas ·{" "}
                  {zone.checks.filter((item) => item.urgent).length} urgentes
                </Text>
              </Pressable>
            ))
          )}
        </ScrollView>
      </Shell>
    </View>
  );
}

function ZoneForm({
  onBack,
  onSave,
}: {
  onBack: () => void;
  onSave: (value: HomeZone) => Promise<void>;
}) {
  const [label, setLabel] = useState("");
  const [destination, setDestination] = useState("");
  const [zoneKind, setZoneKind] = useState<ZoneKind>("kitchen");
  const [error, setError] = useState("");
  const submit = () => {
    if (!label.trim()) {
      setError("Pon una etiqueta reconocible");
      return;
    }
    if (
      label.trim().length < 2 ||
      label.trim().length > 60 ||
      destination.trim().length > 100
    ) {
      setError(
        "Usa entre 2 y 60 caracteres para la etiqueta y hasta 100 para el foco.",
      );
      return;
    }
    setError("");
    void onSave({
      id: `zone-${Date.now()}`,
      label: label.trim(),
      destination: destination.trim(),
      zoneKind,
      status: "observed",
      createdAt: new Date().toISOString(),
      checks: [],
    });
  };
  return (
    <View style={styles.flex}>
      <Header title="Nueva zona" onBack={onBack} />
      <Shell>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.formTitle}>¿Qué zona quieres observar?</Text>
          <Text style={styles.intro}>
            Registra un nombre claro y el foco de cuidado principal.
          </Text>
          <Field
            label="Etiqueta"
            value={label}
            onChangeText={setLabel}
            placeholder="Ej. Cocina principal"
            error={error}
          />
          <Field
            label="Foco de cuidado"
            value={destination}
            onChangeText={setDestination}
            placeholder="Ej. Humedad cerca de la ventana"
          />
          <Text style={styles.label}>Zona</Text>
          <View style={styles.wrap}>
            {zoneKinds.map((value) => (
              <Chip
                key={value}
                value={value}
                selected={zoneKind === value}
                label={zoneKindLabel(value)}
                onPress={setZoneKind}
              />
            ))}
          </View>
          <Button testID="save-zone" label="Guardar zona" onPress={submit} />
        </ScrollView>
      </Shell>
    </View>
  );
}

function ZoneDetail({
  store,
  id,
  onBack,
  onDeleted,
}: {
  store: HomeCareStore;
  id: string;
  onBack: () => void;
  onDeleted: () => void;
}) {
  const zone = store.zoneById(id);
  const [name, setName] = useState("");
  const [urgent, setUrgent] = useState(false);
  if (!zone)
    return (
      <Empty
        title="Zona no disponible"
        body="Regresa al inicio."
        action={<Button label="Volver" onPress={onBack} />}
      />
    );
  const saveItem = () => {
    try {
      if (!name.trim()) throw new Error("Describe la capa");
      void store
        .saveZone(
          addCheck(zone, {
            id: `item-${Date.now()}`,
            name: name.trim(),
            checked: false,
            urgent,
          }),
        )
        .then((ok) => {
          if (ok) {
            setName("");
            setUrgent(false);
          }
        });
    } catch (error) {
      Alert.alert(
        "No se pudo añadir",
        error instanceof Error ? error.message : "Error inesperado",
      );
    }
  };
  const advance = () => {
    try {
      void store.saveZone(
        zone.status === "observed" ? planZone(zone) : resolveZone(zone),
      );
    } catch (error) {
      Alert.alert(
        "Revisa la zona",
        error instanceof Error ? error.message : "Error inesperado",
      );
    }
  };
  return (
    <View style={styles.flex}>
      <Header title={zone.label} onBack={onBack} />
      <Shell>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.detailHero}>
            <Text style={styles.eyebrow}>
              {zoneKindLabel(zone.zoneKind).toUpperCase()}
            </Text>
            <Text style={styles.heroTitle}>{statusLabel(zone.status)}</Text>
            <Text style={styles.heroBody}>
              {zone.destination || "Foco de cuidado por definir"}
            </Text>
          </View>
          <Text style={styles.sectionTitle}>Capas revisables</Text>
          {zone.checks.length === 0 ? (
            <View style={styles.notice}>
              <Text style={styles.noticeText}>
                Todavía no registraste capas.
              </Text>
            </View>
          ) : (
            zone.checks.map((item) => (
              <Pressable
                key={item.id}
                accessibilityRole="checkbox"
                disabled={zone.status !== "observed"}
                accessibilityLabel={item.name + (item.urgent ? " urgente" : "")}
                accessibilityState={{
                  checked: item.checked,
                  disabled: zone.status !== "observed",
                }}
                onPress={() => void store.saveZone(toggleCheck(zone, item.id))}
                style={styles.item}
              >
                <Text style={[styles.check, item.checked && styles.checkDone]}>
                  {item.checked ? "✓" : ""}
                </Text>
                <View style={styles.itemBody}>
                  <Text style={styles.itemTitle}>{item.name}</Text>
                  {item.urgent ? (
                    <Text style={styles.urgent}>URGENTE</Text>
                  ) : null}
                </View>
              </Pressable>
            ))
          )}
          {zone.status === "observed" ? (
            <View style={styles.editor}>
              <Field
                label="Nueva capa"
                value={name}
                onChangeText={setName}
                placeholder="Ej. Sellos de la ventana"
              />
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: urgent }}
                onPress={() => setUrgent((v) => !v)}
                style={styles.urgentToggle}
              >
                <Text style={[styles.check, urgent && styles.checkDone]}>
                  {urgent ? "✓" : ""}
                </Text>
                <Text>Marcar como urgente</Text>
              </Pressable>
              <Button secondary label="Añadir revisión" onPress={saveItem} />
            </View>
          ) : null}
          {zone.status !== "resolved" ? (
            <Button
              label={
                zone.status === "observed"
                  ? "Planificar zona"
                  : "Marcar como resuelta"
              }
              onPress={advance}
            />
          ) : null}
          <Button
            secondary
            danger
            label="Eliminar zona"
            onPress={() =>
              Alert.alert(
                "Eliminar zona",
                "Esta acción retira la zona de la demo.",
                [
                  { text: "Cancelar", style: "cancel" },
                  {
                    text: "Eliminar",
                    style: "destructive",
                    onPress: () =>
                      void store.removeZone(id).then((ok) => ok && onDeleted()),
                  },
                ],
              )
            }
          />
        </ScrollView>
      </Shell>
    </View>
  );
}

function Actions({
  store,
  onBack,
}: {
  store: HomeCareStore;
  onBack: () => void;
}) {
  const [title, setTitle] = useState("");
  const [phase, setPhase] = useState<ActionPhase>("inspect");
  const [error, setError] = useState("");
  const add = () => {
    if (title.trim().length < 3 || title.trim().length > 100) {
      setError("Describe una acción en 3 a 100 caracteres");
      return;
    }
    setError("");
    const action: CareAction = {
      id: `action-${Date.now()}`,
      title: title.trim(),
      phase,
      dueDate: new Date().toISOString(),
      completed: false,
      note: "Dato de demostración",
    };
    void store.saveAction(action).then((ok) => ok && setTitle(""));
  };
  return (
    <View style={styles.flex}>
      <Header title="Plan de cuidado" onBack={onBack} />
      <Shell>
        <ScrollView contentContainerStyle={styles.content}>
          {phases.map((group) => (
            <View key={group}>
              <Text style={styles.sectionTitle}>{phaseLabel(group)}</Text>
              {!store.actions.some((a) => a.phase === group) && (
                <Text style={styles.cardBody}>Sin acciones en esta fase.</Text>
              )}
              {store.actions
                .filter((action) => action.phase === group)
                .map((action) => (
                  <Pressable
                    key={action.id}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: action.completed }}
                    onPress={() => void store.saveAction(toggleAction(action))}
                    style={styles.item}
                  >
                    <Text
                      style={[
                        styles.check,
                        action.completed && styles.checkDone,
                      ]}
                    >
                      {action.completed ? "✓" : ""}
                    </Text>
                    <Text
                      style={[
                        styles.itemTitle,
                        action.completed && styles.done,
                      ]}
                    >
                      {action.title}
                    </Text>
                  </Pressable>
                ))}
            </View>
          ))}
          <View style={styles.editor}>
            <Field
              label="Nueva acción"
              value={title}
              onChangeText={setTitle}
              error={error}
            />
            <View style={styles.wrap}>
              {phases.map((value) => (
                <Chip
                  key={value}
                  value={value}
                  selected={phase === value}
                  label={phaseLabel(value)}
                  onPress={setPhase}
                />
              ))}
            </View>
            <Button label="Añadir acción" onPress={add} />
          </View>
        </ScrollView>
      </Shell>
    </View>
  );
}

function Summary({
  store,
  onBack,
}: {
  store: HomeCareStore;
  onBack: () => void;
}) {
  const progress = store.progress();
  const urgent = store.zones
    .filter((zone) => zone.status !== "resolved")
    .flatMap((zone) => zone.checks)
    .filter((item) => item.urgent).length;
  const resolved = store.zones.filter(
    (zone) => zone.status === "resolved",
  ).length;
  return (
    <View style={styles.flex}>
      <Header title="Resumen" onBack={onBack} />
      <Shell>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.metrics}>
            <Metric value={`${progress.percent}%`} label="revisado" />
            <Metric
              value={`${resolved}/${store.zones.length}`}
              label="resueltas"
            />
            <Metric value={`${urgent}`} label="urgentes" />
          </View>
          <Text style={styles.sectionTitle}>Por zona</Text>
          {zoneKinds.map((zoneKind) => {
            const count = store.zones.filter(
              (zone) => zone.zoneKind === zoneKind,
            ).length;
            return count ? (
              <View key={zoneKind} style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>
                  {zoneKindLabel(zoneKind)}
                </Text>
                <View style={styles.bar}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        width: `${Math.max(12, (count / Math.max(1, store.zones.length)) * 100)}%`,
                      },
                    ]}
                  />
                </View>
                <Text>{count}</Text>
              </View>
            ) : null;
          })}
          {store.zones
            .filter((z) => z.status !== "resolved")
            .flatMap((z) =>
              z.checks
                .filter((c) => c.urgent)
                .map((c) => (
                  <View key={z.id + "-" + c.id} style={styles.card}>
                    <Text style={styles.urgent}>URGENTE · {z.label}</Text>
                    <Text style={styles.cardTitle}>{c.name}</Text>
                  </View>
                )),
            )}
          <View style={styles.notice}>
            <Text style={styles.noticeTitle}>¿Qué queda por revisar?</Text>
            <Text style={styles.noticeText}>
              El avance mide capas revisadas. Las urgencias siguen visibles
              hasta resolver su zona. El plan de cuidado se completa por
              separado.
            </Text>
          </View>
        </ScrollView>
      </Shell>
    </View>
  );
}
function Metric({ value, label }: { value: string; label: string }) {
  return (
    <View
      accessible
      accessibilityLabel={`${value} ${label}`}
      style={styles.metric}
    >
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  flex: { flex: 1 },
  loader: { flex: 1 },
  shell: { flex: 1, alignSelf: "center" },
  header: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: 16,
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 20,
    fontWeight: "900",
    color: colors.ink,
  },
  back: { width: 52, minHeight: 44, justifyContent: "center" },
  backText: { fontSize: 40, color: colors.blue, lineHeight: 42 },
  space: { width: 52 },
  content: { padding: 18, paddingBottom: 48, gap: 12 },
  hero: { backgroundColor: colors.blue, borderRadius: 24, padding: 22 },
  detailHero: { backgroundColor: colors.blue, borderRadius: 22, padding: 21 },
  eyebrow: {
    color: "#CDE3DF",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.1,
  },
  heroTitle: {
    color: colors.white,
    fontSize: 30,
    fontWeight: "900",
    marginTop: 7,
  },
  heroBody: { color: "#DCEAEC", marginTop: 5 },
  progress: {
    height: 10,
    backgroundColor: "#407784",
    borderRadius: 8,
    marginTop: 18,
    overflow: "hidden",
  },
  progressFill: { height: 10, backgroundColor: "#E6B65E" },
  sectionTitle: {
    color: colors.ink,
    fontWeight: "900",
    fontSize: 20,
    marginTop: 9,
  },
  menu: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 16,
    gap: 14,
  },
  menuIcon: {
    width: 43,
    height: 43,
    lineHeight: 43,
    textAlign: "center",
    borderRadius: 14,
    backgroundColor: colors.pale,
    color: colors.blue,
    fontSize: 21,
    fontWeight: "900",
  },
  menuBody: { flex: 1 },
  menuTitle: { color: colors.ink, fontSize: 17, fontWeight: "900" },
  menuText: { color: colors.muted, marginTop: 3, lineHeight: 19 },
  chevron: { color: colors.aqua, fontSize: 31 },
  button: {
    minHeight: 50,
    backgroundColor: colors.aqua,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    marginTop: 8,
  },
  buttonSecondary: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.aqua,
  },
  buttonDanger: { borderColor: colors.coral },
  buttonText: { color: colors.white, fontWeight: "900" },
  buttonSecondaryText: { color: colors.aqua },
  sandbox: {
    textAlign: "center",
    color: colors.muted,
    fontSize: 12,
    marginTop: 9,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
  },
  emptyIcon: { fontSize: 62, color: colors.aqua },
  emptyTitle: {
    color: colors.ink,
    fontSize: 24,
    fontWeight: "900",
    textAlign: "center",
    marginTop: 10,
  },
  emptyBody: {
    color: colors.muted,
    textAlign: "center",
    lineHeight: 21,
    marginVertical: 10,
  },
  chipRow: { gap: 8, paddingBottom: 4 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  chip: {
    minHeight: 44,
    justifyContent: "center",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 22,
  },
  chipSelected: { backgroundColor: colors.blue, borderColor: colors.blue },
  chipText: { color: colors.ink, fontWeight: "700" },
  chipTextSelected: { color: colors.white },
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 17,
    borderRadius: 18,
  },
  cardTop: { flexDirection: "row", justifyContent: "space-between", gap: 9 },
  cardTitle: {
    flexShrink: 1,
    color: colors.ink,
    fontSize: 18,
    fontWeight: "900",
  },
  status: {
    color: colors.white,
    backgroundColor: colors.aqua,
    borderRadius: 15,
    overflow: "hidden",
    paddingHorizontal: 9,
    paddingVertical: 4,
    fontWeight: "800",
    fontSize: 11,
  },
  zoneKind: { color: colors.aqua, fontWeight: "800", marginTop: 8 },
  cardBody: { color: colors.muted, marginTop: 7 },
  formTitle: { color: colors.ink, fontSize: 28, fontWeight: "900" },
  intro: { color: colors.muted, lineHeight: 21, marginBottom: 9 },
  field: { marginTop: 7 },
  label: { color: colors.ink, fontWeight: "800", marginBottom: 7 },
  input: {
    minHeight: 50,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    paddingHorizontal: 14,
    color: colors.ink,
  },
  multiline: { minHeight: 100, paddingTop: 12, textAlignVertical: "top" },
  inputError: { borderColor: colors.coral },
  error: { color: colors.coral, marginTop: 5 },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 14,
  },
  check: {
    width: 28,
    height: 28,
    borderWidth: 2,
    borderColor: colors.aqua,
    borderRadius: 8,
    textAlign: "center",
    lineHeight: 24,
    fontWeight: "900",
    color: colors.white,
  },
  checkDone: { backgroundColor: colors.aqua },
  itemBody: { flex: 1 },
  itemTitle: {
    flexShrink: 1,
    color: colors.ink,
    fontWeight: "800",
    fontSize: 16,
  },
  urgent: {
    color: colors.coral,
    fontSize: 11,
    fontWeight: "900",
    marginTop: 4,
  },
  editor: {
    backgroundColor: colors.pale,
    borderRadius: 18,
    padding: 16,
    marginTop: 8,
  },
  urgentToggle: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: 9,
  },
  done: { textDecorationLine: "line-through", color: colors.muted },
  notice: {
    backgroundColor: colors.cream,
    borderLeftWidth: 4,
    borderLeftColor: colors.amber,
    borderRadius: 13,
    padding: 16,
  },
  noticeTitle: { color: colors.ink, fontWeight: "900" },
  noticeText: { color: colors.muted, lineHeight: 20, marginTop: 3 },
  metrics: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  metric: {
    width: 145,
    minHeight: 105,
    backgroundColor: colors.blue,
    borderRadius: 17,
    padding: 16,
  },
  metricValue: { color: colors.white, fontSize: 29, fontWeight: "900" },
  metricLabel: { color: "#CDE3DF", marginTop: 4 },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.white,
    borderRadius: 13,
    padding: 14,
  },
  summaryLabel: { width: 84, color: colors.ink, fontWeight: "700" },
  bar: {
    flex: 1,
    height: 9,
    backgroundColor: colors.pale,
    borderRadius: 6,
    overflow: "hidden",
  },
  barFill: { height: 9, backgroundColor: colors.aqua },
});
