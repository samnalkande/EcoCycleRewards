import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, MapPin, Phone, Truck, Clock, CheckCircle2 } from "lucide-react";
import type { Pickup } from "@shared/schema";
import { Logo } from "@/components/Logo";
import { Footer } from "@/components/Footer";

export default function Tracking() {
  const { id } = useParams<{ id: string }>();
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [vanPosition, setVanPosition] = useState(0);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [user, authLoading, toast]);

  const { data: pickup, isLoading } = useQuery<Pickup>({
    queryKey: [`/api/pickups/${id}`],
    enabled: !!user && !!id,
  });

  // Animate van movement
  useEffect(() => {
    if (pickup?.status === "in_transit") {
      const interval = setInterval(() => {
        setVanPosition((prev) => (prev >= 100 ? 0 : prev + 0.5));
      }, 50);
      return () => clearInterval(interval);
    }
  }, [pickup?.status]);

  const getStatusInfo = (status: string) => {
    switch (status) {
      case "pending":
        return { text: "Pickup Pending", color: "bg-chart-4", icon: Clock };
      case "scheduled":
        return { text: "Scheduled", color: "bg-chart-3", icon: Clock };
      case "in_transit":
        return { text: "Driver on the way", color: "bg-blue-500", icon: Truck };
      case "completed":
        return { text: "Completed", color: "bg-chart-2", icon: CheckCircle2 };
      case "cancelled":
        return { text: "Cancelled", color: "bg-destructive", icon: Clock };
      default:
        return { text: status, color: "bg-secondary", icon: Clock };
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading tracking information...</p>
        </div>
      </div>
    );
  }

  if (!pickup) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <p className="text-muted-foreground mb-4">Pickup not found</p>
            <Button onClick={() => window.location.href = "/"} data-testid="button-back-home">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const statusInfo = getStatusInfo(pickup.status);
  const StatusIcon = statusInfo.icon;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <Logo size="md" showText={true} />
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.location.href = "/"}
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
            Pickup Tracking
          </h1>
          <p className="text-muted-foreground">Track your e-waste collection in real-time</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map Display */}
          <div className="lg:col-span-2">
            <Card className="overflow-hidden" data-testid="card-map">
              <CardHeader className="bg-gradient-to-r from-primary/10 to-chart-2/10">
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  Collection Route
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {/* Simulated Map */}
                <div className="relative h-96 bg-gradient-to-br from-muted/30 to-muted/10">
                  {/* Grid Background */}
                  <div className="absolute inset-0 opacity-20">
                    <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                      <defs>
                        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                          <path
                            d="M 40 0 L 0 0 0 40"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1"
                          />
                        </pattern>
                      </defs>
                      <rect width="100%" height="100%" fill="url(#grid)" />
                    </svg>
                  </div>

                  {/* Route Line */}
                  <svg
                    className="absolute inset-0 w-full h-full"
                    viewBox="0 0 400 400"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M 50 350 Q 100 300, 150 320 T 250 280 T 350 50"
                      stroke="hsl(var(--primary))"
                      strokeWidth="4"
                      fill="none"
                      strokeDasharray="8,4"
                      opacity="0.5"
                    />
                  </svg>

                  {/* User Location Pin */}
                  <div
                    className="absolute"
                    style={{ left: "87.5%", top: "12.5%" }}
                    data-testid="pin-destination"
                  >
                    <div className="relative">
                      <MapPin className="w-8 h-8 text-primary fill-primary animate-pulse" />
                      <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
                        <Badge className="bg-primary text-primary-foreground">
                          Your Location
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Van Animation (only when in transit) */}
                  {pickup.status === "in_transit" && (
                    <div
                      className="absolute transition-all duration-100"
                      style={{
                        left: `${12.5 + (vanPosition / 100) * 75}%`,
                        top: `${87.5 - (vanPosition / 100) * 75}%`,
                      }}
                      data-testid="icon-van"
                    >
                      <div className="relative">
                        <div className="bg-blue-500 text-white p-2 rounded-full shadow-lg">
                          <Truck className="w-6 h-6" />
                        </div>
                        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
                          <Badge className="bg-blue-500 text-white">
                            {pickup.driverName || "Driver"}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Starting Point */}
                  <div
                    className="absolute"
                    style={{ left: "12.5%", top: "87.5%" }}
                    data-testid="pin-start"
                  >
                    <div className="w-4 h-4 bg-chart-2 rounded-full border-2 border-white shadow-lg"></div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Progress Stepper */}
            <Card className="mt-6" data-testid="card-progress">
              <CardHeader>
                <CardTitle className="text-lg">Pickup Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  {/* Progress Line */}
                  <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border"></div>
                  <div
                    className="absolute left-6 top-0 w-0.5 bg-primary transition-all duration-500"
                    style={{
                      height:
                        pickup.status === "completed"
                          ? "100%"
                          : pickup.status === "in_transit"
                          ? "66%"
                          : pickup.status === "scheduled"
                          ? "33%"
                          : "0%",
                    }}
                  ></div>

                  <div className="space-y-8 relative">
                    {/* Submitted */}
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 relative z-10">
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <div className="flex-1 pt-2">
                        <h4 className="font-semibold text-foreground">Submitted</h4>
                        <p className="text-sm text-muted-foreground">
                          Request received and confirmed
                        </p>
                      </div>
                    </div>

                    {/* Scheduled */}
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-12 h-12 rounded-full ${
                          pickup.status === "scheduled" ||
                          pickup.status === "in_transit" ||
                          pickup.status === "completed"
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        } flex items-center justify-center flex-shrink-0 relative z-10`}
                      >
                        <Clock className="w-6 h-6" />
                      </div>
                      <div className="flex-1 pt-2">
                        <h4 className="font-semibold text-foreground">Scheduled</h4>
                        <p className="text-sm text-muted-foreground">
                          {pickup.scheduledDate
                            ? new Date(pickup.scheduledDate).toLocaleString()
                            : "Awaiting schedule"}
                        </p>
                      </div>
                    </div>

                    {/* In Transit */}
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-12 h-12 rounded-full ${
                          pickup.status === "in_transit" || pickup.status === "completed"
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        } flex items-center justify-center flex-shrink-0 relative z-10`}
                      >
                        <Truck className="w-6 h-6" />
                      </div>
                      <div className="flex-1 pt-2">
                        <h4 className="font-semibold text-foreground">In Transit</h4>
                        <p className="text-sm text-muted-foreground">
                          {pickup.status === "in_transit"
                            ? "Driver is on the way"
                            : "Not started yet"}
                        </p>
                      </div>
                    </div>

                    {/* Completed */}
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-12 h-12 rounded-full ${
                          pickup.status === "completed"
                            ? "bg-chart-2 text-white"
                            : "bg-muted text-muted-foreground"
                        } flex items-center justify-center flex-shrink-0 relative z-10`}
                      >
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <div className="flex-1 pt-2">
                        <h4 className="font-semibold text-foreground">Completed</h4>
                        <p className="text-sm text-muted-foreground">
                          {pickup.completedDate
                            ? new Date(pickup.completedDate).toLocaleString()
                            : "Not completed yet"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Status Panel */}
          <div className="space-y-6">
            <Card className="border-2 border-primary/20" data-testid="card-status">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <StatusIcon className="w-5 h-5" />
                  Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Badge className={`${statusInfo.color} text-white text-base px-4 py-1`}>
                    {statusInfo.text}
                  </Badge>
                </div>

                {pickup.status === "in_transit" && (
                  <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                    <p className="text-sm font-medium text-foreground mb-1">
                      Estimated Arrival
                    </p>
                    <p className="text-lg font-display font-bold text-foreground">
                      {pickup.estimatedArrival
                        ? new Date(pickup.estimatedArrival).toLocaleTimeString()
                        : "15-20 minutes"}
                    </p>
                  </div>
                )}

                {pickup.driverName && (
                  <div className="pt-4 border-t border-border">
                    <h4 className="text-sm font-medium text-muted-foreground mb-3">
                      Driver Details
                    </h4>
                    <div className="space-y-2">
                      <div>
                        <p className="text-sm text-muted-foreground">Name</p>
                        <p className="font-medium text-foreground">{pickup.driverName}</p>
                      </div>
                      {pickup.driverPhone && (
                        <div>
                          <p className="text-sm text-muted-foreground">Phone</p>
                          <a
                            href={`tel:${pickup.driverPhone}`}
                            className="font-medium text-primary hover:underline flex items-center gap-1"
                          >
                            <Phone className="w-4 h-4" />
                            {pickup.driverPhone}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {pickup.address && (
                  <div className="pt-4 border-t border-border">
                    <h4 className="text-sm font-medium text-muted-foreground mb-2">
                      Pickup Address
                    </h4>
                    <p className="text-sm text-foreground">{pickup.address}</p>
                  </div>
                )}

                {pickup.notes && (
                  <div className="pt-4 border-t border-border">
                    <h4 className="text-sm font-medium text-muted-foreground mb-2">Notes</h4>
                    <p className="text-sm text-foreground">{pickup.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {pickup.status === "in_transit" && (
              <Card className="bg-gradient-to-br from-chart-3/10 to-primary/5">
                <CardContent className="pt-6 text-center">
                  <Truck className="w-12 h-12 text-primary mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground mb-4">
                    Please ensure someone is available to hand over the e-waste items
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
