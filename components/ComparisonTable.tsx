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
import type { ComparisonRow } from "@/types/weather";

type ComparisonTableProps = {
  rows: ComparisonRow[];
};

export function ComparisonTable({ rows }: ComparisonTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Comparison rows</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Observed UTC</TableHead>
              <TableHead>Forecast UTC</TableHead>
              <TableHead>Temp forecast</TableHead>
              <TableHead>Temp actual</TableHead>
              <TableHead>Temp error</TableHead>
              <TableHead>Wind forecast</TableHead>
              <TableHead>Wind actual</TableHead>
              <TableHead>Wind error</TableHead>
              <TableHead>Dir error</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-muted-foreground">
                  Matched comparison rows will appear here when data overlaps
                  within 30 minutes.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={`${row.stationId}-${row.observationTimeUtc}`}>
                  <TableCell>{formatUtcForDisplay(row.observationTimeUtc)}</TableCell>
                  <TableCell>{formatUtcForDisplay(row.forecastTimeUtc)}</TableCell>
                  <TableCell>{row.forecast.temperatureC ?? "-"}</TableCell>
                  <TableCell>{row.observation.temperatureC ?? "-"}</TableCell>
                  <TableCell>{row.errors.temperatureC ?? "-"}</TableCell>
                  <TableCell>{row.forecast.windSpeedKt ?? "-"}</TableCell>
                  <TableCell>{row.observation.windSpeedKt ?? "-"}</TableCell>
                  <TableCell>{row.errors.windSpeedKt ?? "-"}</TableCell>
                  <TableCell>{row.errors.windDirectionDeg ?? "-"}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
