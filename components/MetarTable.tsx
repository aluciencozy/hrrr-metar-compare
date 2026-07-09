import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { displayTimeZoneLabel, formatTimeForDisplay } from "@/lib/time";
import type { DisplayTimeZone, MetarRow } from "@/types/weather";

type MetarTableProps = {
  rows: MetarRow[];
  timeZone: DisplayTimeZone;
};

export function MetarTable({ rows, timeZone }: MetarTableProps) {
  const timeZoneLabel = displayTimeZoneLabel(timeZone);

  return (
    <Card>
      <CardHeader>
        <CardTitle>METAR observations</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Observed {timeZoneLabel}</TableHead>
              <TableHead>Temp C</TableHead>
              <TableHead>Dew point C</TableHead>
              <TableHead>Wind kt</TableHead>
              <TableHead>Gust kt</TableHead>
              <TableHead>Direction</TableHead>
              <TableHead>Visibility sm</TableHead>
              <TableHead>Raw METAR</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-muted-foreground">
                  METAR observations will appear after a comparison runs.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={`${row.stationId}-${row.observationTimeUtc}`}>
                  <TableCell>
                    {formatTimeForDisplay(row.observationTimeUtc, timeZone)}
                  </TableCell>
                  <TableCell>{row.temperatureC ?? "-"}</TableCell>
                  <TableCell>{row.dewPointC ?? "-"}</TableCell>
                  <TableCell>{row.windSpeedKt ?? "-"}</TableCell>
                  <TableCell>{row.windGustKt ?? "-"}</TableCell>
                  <TableCell>{row.windDirectionDeg ?? "-"}</TableCell>
                  <TableCell>{row.visibilitySm ?? "-"}</TableCell>
                  <TableCell className="max-w-md truncate">
                    {row.rawText ?? "-"}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
