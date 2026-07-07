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
import type { DisplayTimeZone, ForecastRow } from "@/types/weather";

type ForecastTableProps = {
  rows: ForecastRow[];
  timeZone: DisplayTimeZone;
};

export function ForecastTable({ rows, timeZone }: ForecastTableProps) {
  const timeZoneLabel = displayTimeZoneLabel(timeZone);
  const leadLabel = (leadDays: number) =>
    leadDays === 0 ? "Latest run" : `${leadDays * 24}h prior`;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Forecast data</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Time {timeZoneLabel}</TableHead>
              <TableHead>Forecast made</TableHead>
              <TableHead>Temp C</TableHead>
              <TableHead>Dew point C</TableHead>
              <TableHead>Wind kt</TableHead>
              <TableHead>Gust kt</TableHead>
              <TableHead>Direction</TableHead>
              <TableHead>Pressure hPa</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-muted-foreground">
                  Forecast rows will appear after a comparison runs.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.timeUtc}>
                  <TableCell>{formatTimeForDisplay(row.timeUtc, timeZone)}</TableCell>
                  <TableCell>{leadLabel(row.forecastLeadDays)}</TableCell>
                  <TableCell>{row.temperatureC ?? "-"}</TableCell>
                  <TableCell>{row.dewPointC ?? "-"}</TableCell>
                  <TableCell>{row.windSpeedKt ?? "-"}</TableCell>
                  <TableCell>{row.windGustKt ?? "-"}</TableCell>
                  <TableCell>{row.windDirectionDeg ?? "-"}</TableCell>
                  <TableCell>{row.pressureHpa ?? "-"}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
