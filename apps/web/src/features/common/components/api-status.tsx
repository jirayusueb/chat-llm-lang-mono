"use client";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useHealthCheck } from "@/features/common/hooks/use-health-check";

export function ApiStatus() {
  const {
    data: healthData,
    isLoading: healthLoading,
    isError: healthError,
  } = useHealthCheck();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Health Check
          {healthLoading && <Badge variant="secondary">Loading...</Badge>}
          {healthError && <Badge variant="destructive">Error</Badge>}
          {healthData && <Badge variant="default">Connected</Badge>}
        </CardTitle>
        <CardDescription>Server health monitoring</CardDescription>
      </CardHeader>
      <CardContent>
        {healthData && (
          <div className="space-y-2">
            <p className="text-sm">
              <span className="font-medium">Status:</span> Healthy
            </p>
            <p className="text-sm">
              <span className="font-medium">Version:</span> {healthData.version}
            </p>
            <p className="text-sm">
              <span className="font-medium">Uptime:</span>{" "}
              {Math.floor(healthData.uptime)}s
            </p>
            <p className="text-sm">
              <span className="font-medium">Response Time:</span>{" "}
              {healthData.responseTime}ms
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
