import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatUtcForDisplay } from "@/lib/time";
import type { ForecastRow } from "@/types/weather";

type ForecastTableProps = {
  rows: ForecastRow[];
};

export function ForecastTable({ rows }: ForecastTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Forecast data</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Time UTC</TableHead>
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
                <TableCell colSpan={7} className="text-muted-foreground">
                  Forecast rows will appear after a comparison runs.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.timeUtc}>
                  <TableCell>{formatUtcForDisplay(row.timeUtc)}</TableCell>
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
