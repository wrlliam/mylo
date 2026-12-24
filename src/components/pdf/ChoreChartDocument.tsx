import { Document, Page, Path, StyleSheet, Svg, Text, View } from "@react-pdf/renderer";
import { DAYS } from "@/lib/chores";

const LINE = "#d4d4d4";

const s = StyleSheet.create({
  page: { padding: 36, fontFamily: "Helvetica", fontSize: 12, color: "#171717" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 20 },
  title: { fontSize: 28, fontFamily: "Helvetica-Bold" },
  week: { color: "#525252" },
  row: { flexDirection: "row", borderBottomWidth: 1, borderColor: LINE },
  chore: { flex: 3, paddingVertical: 10, paddingRight: 8 },
  points: { fontSize: 10, color: "#707070", marginTop: 2 },
  day: { flex: 1, alignItems: "center", justifyContent: "center", borderLeftWidth: 1, borderColor: LINE },
});

/** A paper version of the chart: colour in a star for each day a chore is done. `on` says on which days it has one, Monday first. */
// shortcut: Helvetica only covers Western European letters, register a font file if names need more.
export function ChoreChartDocument({
  name,
  chores,
  date,
}: {
  name: string;
  chores: { id: string; title: string; pointValue: number; on: boolean[] }[];
  /** Left open to fill in when not given. */
  date?: string;
}) {
  return (
    <Document title={`${name} chore chart`}>
      <Page size="A4" orientation="landscape" style={s.page}>
        <View style={s.header}>
          <Text style={s.title}>{name}</Text>
          <Text style={s.week}>Week of {date ?? "____________"}</Text>
        </View>
        <View style={s.row} fixed>
          <Text style={s.chore}>Chore</Text>
          {DAYS.map((d) => (
            <View key={d} style={s.day}>
              <Text>{d}</Text>
            </View>
          ))}
        </View>
        {chores.map((chore) => (
          <View key={chore.id} style={s.row} wrap={false}>
            <View style={s.chore}>
              <Text>{chore.title}</Text>
              <Text style={s.points}>{chore.pointValue} points</Text>
            </View>
            {DAYS.map((d, i) => (
              <View key={d} style={s.day}>
                {chore.on[i] && (
                  <Svg viewBox="0 0 24 24" width={24} height={24}>
                    <Path
                      d="M12 1c.7 6.4 3.9 10 11 11-7.1 1-10.3 4.6-11 11-.7-6.4-3.9-10-11-11 7.1-1 10.3-4.6 11-11Z"
                      stroke="#a3a3a3"
                      strokeWidth={1}
                      fill="none"
                    />
                  </Svg>
                )}
              </View>
            ))}
          </View>
        ))}
        {chores.length === 0 && <Text style={{ paddingVertical: 12, color: "#707070" }}>No chores yet</Text>}
      </Page>
    </Document>
  );
}
