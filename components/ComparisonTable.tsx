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
import { modelLabel } from "@/lib/models";
import type { ComparisonRow, DisplayTimeZone } from "@/types/weather";

type ComparisonTableProps = {
  rows: ComparisonRow[];
  timeZone: DisplayTimeZone;
};

export function ComparisonTable({ rows, timeZone }: ComparisonTableProps) {
  const timeZoneLabel = displayTimeZoneLabel(timeZone);
  const leadLabel = (leadDays: number) =>
    leadDays === 0 ? "Latest run" : `${leadDays * 24}h prior`;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Comparison rows</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Model</TableHead>
              <TableHead>Observed {timeZoneLabel}</TableHead>
              <TableHead>Forecast {timeZoneLabel}</TableHead>
              <TableHead>Forecast made</TableHead>
              <TableHead>Temp forecast</TableHead>
              <TableHead>Temp actual</TableHead>
              <TableHead>Temp error</TableHead>
              <TableHead>Wind forecast</TableHead>
              <TableHead>Wind actual</TableHead>
              <TableHead>Wind error</TableHead>
              <TableHead>Dir error</TableHead>
              <TableHead>Precip forecast</TableHead>
              <TableHead>Visibility actual</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={13} className="text-muted-foreground">
                  Matched comparison rows will appear here when data overlaps
                  within 30 minutes.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={`${row.forecast.model}-${row.stationId}-${row.observationTimeUtc}`}>
                  <TableCell>{modelLabel(row.forecast.model)}</TableCell>
                  <TableCell>
                    {formatTimeForDisplay(row.observationTimeUtc, timeZone)}
                  </TableCell>
                  <TableCell>
                    {formatTimeForDisplay(row.forecastTimeUtc, timeZone)}
                  </TableCell>
                  <TableCell>{leadLabel(row.forecast.forecastLeadDays)}</TableCell>
                  <TableCell>{row.forecast.temperatureC ?? "-"}</TableCell>
                  <TableCell>{row.observation.temperatureC ?? "-"}</TableCell>
                  <TableCell>{row.errors.temperatureC ?? "-"}</TableCell>
                  <TableCell>{row.forecast.windSpeedKt ?? "-"}</TableCell>
                  <TableCell>{row.observation.windSpeedKt ?? "-"}</TableCell>
                  <TableCell>{row.errors.windSpeedKt ?? "-"}</TableCell>
                  <TableCell>{row.errors.windDirectionDeg ?? "-"}</TableCell>
                  <TableCell>
                    {row.forecast.precipitationMm === undefined
                      ? "-"
                      : `${row.forecast.precipitationMm} mm`}
                  </TableCell>
                  <TableCell>
                    {row.observation.visibilitySm === undefined
                      ? "-"
                      : `${row.observation.visibilitySm} sm`}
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
