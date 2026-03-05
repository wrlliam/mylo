import { Document, Page, Text, View, StyleSheet, Image } from "@react-pdf/renderer";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const styles = StyleSheet.create({
  page: {
    padding: 32,
    backgroundColor: "#fafafa",
    fontFamily: "Helvetica",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 12,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontFamily: "Helvetica-Bold",
    color: "#1a1a2e",
  },
  subtitle: {
    fontSize: 11,
    color: "#666",
    marginTop: 2,
  },
  table: {
    marginTop: 8,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#6c63ff",
    borderRadius: 6,
    marginBottom: 2,
  },
  choreHeaderCell: {
    flex: 3,
    padding: 6,
    color: "white",
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
  },
  dayHeaderCell: {
    flex: 1,
    padding: 6,
    color: "white",
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    marginBottom: 2,
    borderRadius: 4,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#e8e8f0",
  },
  rowAlt: {
    backgroundColor: "#f5f5ff",
  },
  choreCell: {
    flex: 3,
    padding: 6,
    fontSize: 9,
    color: "#333",
  },
  chorePoints: {
    fontSize: 8,
    color: "#6c63ff",
    marginTop: 1,
  },
  dayCell: {
    flex: 1,
    padding: 6,
    alignItems: "center",
    justifyContent: "center",
    borderLeftWidth: 1,
    borderLeftColor: "#e8e8f0",
  },
  checkbox: {
    width: 14,
    height: 14,
    borderWidth: 1.5,
    borderColor: "#6c63ff",
    borderRadius: 3,
  },
});

interface ChoreChartProps {
  childName: string;
  avatarDataUri?: string;
  weekLabel: string;
  chores: Array<{ id: string; title: string; pointValue: number }>;
}

export default function ChoreChartDocument({ childName, avatarDataUri, weekLabel, chores }: ChoreChartProps) {
  return (
    <Document>
      <Page size="A4" orientation="landscape" style={styles.page}>
        <View style={styles.header}>
          {avatarDataUri && <Image src={avatarDataUri} style={styles.avatar} />}
          <View style={styles.headerText}>
            <Text style={styles.title}>{childName}&apos;s Chore Chart</Text>
            <Text style={styles.subtitle}>{weekLabel}</Text>
          </View>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.choreHeaderCell}>Chore</Text>
            {DAYS.map((d) => (
              <Text key={d} style={styles.dayHeaderCell}>{d}</Text>
            ))}
          </View>

          {chores.map((chore, i) => (
            <View key={chore.id} style={[styles.row, i % 2 === 1 ? styles.rowAlt : {}]}>
              <View style={styles.choreCell}>
                <Text>{chore.title}</Text>
                <Text style={styles.chorePoints}>⭐ {chore.pointValue} pts</Text>
              </View>
              {DAYS.map((d) => (
                <View key={d} style={styles.dayCell}>
                  <View style={styles.checkbox} />
                </View>
              ))}
            </View>
          ))}

          {chores.length === 0 && (
            <View style={styles.row}>
              <Text style={{ padding: 12, fontSize: 10, color: "#999" }}>No chores assigned.</Text>
            </View>
          )}
        </View>
      </Page>
    </Document>
  );
}
